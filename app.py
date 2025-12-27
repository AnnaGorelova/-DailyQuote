from flask import Flask, render_template, jsonify, request, send_from_directory, send_file
import pandas as pd
import random
import json
import hashlib
from datetime import datetime, timedelta
import os
from googletrans import Translator
import requests

app = Flask(__name__)

TARGET_CATEGORIES = ['love', 'wisdom', 'friendship', 'books', 'movies']
CACHE_FILE = 'translation_cache.json'
MOVIES_CACHE_FILE = 'movies_cache.json'
CACHE_DURATION_DAYS = 365

MOVIES_API_URL = "https://movie-quotes-api.vercel.app/api/v1/quotes"

CATEGORY_NAMES = {
    'love': 'Любовь',
    'wisdom': 'Мудрость', 
    'friendship': 'Дружба',
    'books': 'Книги',
    'movies': 'Фильмы',
    'all': 'Все цитаты'
}

class TranslationCache:
    def __init__(self, cache_file=CACHE_FILE):
        self.cache_file = cache_file
        self.cache = self.load_cache()
    
    def load_cache(self):
        if os.path.exists(self.cache_file):
            try:
                with open(self.cache_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except:
                return {}
        return {}
    
    def save_cache(self):
        with open(self.cache_file, 'w', encoding='utf-8') as f:
            json.dump(self.cache, f, ensure_ascii=False, indent=2)
    
    def get_cache_key(self, text, lang):
        text_hash = hashlib.md5(text.encode('utf-8')).hexdigest()
        return f"{text_hash}_{lang}"
    
    def get(self, text, lang):
        key = self.get_cache_key(text, lang)
        if key in self.cache:
            cache_entry = self.cache[key]
            cache_time = datetime.fromisoformat(cache_entry['timestamp'])
            if datetime.now() - cache_time < timedelta(days=CACHE_DURATION_DAYS):
                return cache_entry['translation']
        return None
    
    def set(self, text, lang, translation):
        key = self.get_cache_key(text, lang)
        self.cache[key] = {
            'translation': translation,
            'timestamp': datetime.now().isoformat(),
            'original': text,
            'lang': lang
        }
        self.save_cache()

class MoviesCache:
    def __init__(self, cache_file=MOVIES_CACHE_FILE):
        self.cache_file = cache_file
        self.cache = self.load_cache()
    
    def load_cache(self):
        if os.path.exists(self.cache_file):
            try:
                with open(self.cache_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except:
                return {}
        return {}
    
    def save_cache(self):
        with open(self.cache_file, 'w', encoding='utf-8') as f:
            json.dump(self.cache, f, ensure_ascii=False, indent=2)
    
    def is_fresh(self):
        if not os.path.exists(self.cache_file):
            return False
        file_time = os.path.getmtime(self.cache_file)
        cache_time = datetime.fromtimestamp(file_time)
        return datetime.now() - cache_time < timedelta(hours=24)
    
    def get(self):
        return self.cache if self.cache else None
    
    def set(self, data):
        self.cache = data
        self.save_cache()

cache = TranslationCache()
movies_cache = MoviesCache()
translator = Translator()

df = None
movies_data = None

def is_book_author(author_string):
    if not isinstance(author_string, str):
        return False
    if ',' in author_string:
        parts = author_string.split(',')
        if len(parts) >= 2 and len(parts[1].strip()) > 0:
            return True
    return False

def parse_book_info(author_string):
    if not isinstance(author_string, str):
        return author_string, ""
    if ',' in author_string:
        parts = author_string.split(',', 1)
        author = parts[0].strip()
        book_title = parts[1].strip()
        return author, book_title
    return author_string, ""

def load_quotes():
    global df
    try:
        csv_paths = ['quotes.csv', 'data/quotes.csv', './data/quotes.csv']
        for path in csv_paths:
            if os.path.exists(path):
                try:
                    df = pd.read_csv(path, encoding='utf-8')
                    print(f"Загружен CSV: {path}")
                    break
                except Exception as e:
                    print(f"Ошибка загрузки {path}: {e}")
                    continue
        
        if df is None:
            print("CSV не найден, создаем тестовые данные")
            test_data = {
                'quote': ['I love you.', 'Wisdom is power.', 'Friendship is magic.'],
                'author': ['Author 1', 'Author 2', 'Author 3'],
                'category': ['love', 'wisdom', 'friendship']
            }
            df = pd.DataFrame(test_data)
        
        if 'quote' in df.columns and 'author' in df.columns:
            if 'category' in df.columns:
                df = df[['quote', 'author', 'category']]
            elif 'tags' in df.columns:
                df = df[['quote', 'author', 'tags']]
                df.columns = ['quote', 'author', 'category']
            else:
                third_column = df.columns[2]
                df = df[['quote', 'author', third_column]]
                df.columns = ['quote', 'author', 'category']
        
        df['category'] = df['category'].astype(str).str.lower()
        
        if os.path.exists(CACHE_FILE):
            with open(CACHE_FILE, 'r', encoding='utf-8') as f:
                existing_cache = json.load(f)
                cache.cache.update(existing_cache)
        
        print(f"Загружено цитат: {len(df)}")
        return True
    except Exception as e:
        print(f"Ошибка загрузки цитат: {e}")
        return False

def load_movies_quotes():
    global movies_data
    try:
        if movies_cache.is_fresh() and movies_cache.get():
            movies_data = movies_cache.get()
            print("Загружены фильмы из кэша")
            return True
        
        response = requests.get(MOVIES_API_URL, timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data.get('status') == 'OK':
                movies_data = data['data']
                movies_cache.set(movies_data)
                print("Загружены фильмы из API")
                return True
    except Exception as e:
        print(f"Ошибка загрузки фильмов: {e}")
    
    test_movies = [
        {
            'id': 0,
            'title': 'Побег из Шоушенка',
            'year': '1994',
            'quotes': ['Энди Дуфрейн: Помни, Рэд, надежда — это хорошая вещь, может, лучшая из вещей, и хорошая вещь никогда не умирает.']
        },
        {
            'id': 1,
            'title': 'Крестный отец',
            'year': '1972',
            'quotes': ['Дон Корлеоне: Я сделаю ему предложение, от которого он не сможет отказаться.']
        }
    ]
    movies_data = test_movies
    movies_cache.set(movies_data)
    print("Используются тестовые данные фильмов")
    return True

def translate_text(text, target_lang='ru'):
    if not text or text.strip() == '':
        return text
    cached = cache.get(text, target_lang)
    if cached:
        return cached
    try:
        translation = translator.translate(text, dest=target_lang)
        translated_text = translation.text
        cache.set(text, target_lang, translated_text)
        return translated_text
    except:
        return text

def get_random_movie_quote():
    global movies_data
    if not movies_data:
        return None
    
    try:
        movie = random.choice(movies_data)
        
        if movie.get('quotes') and len(movie['quotes']) > 0:
            quote = random.choice(movie['quotes'])
        else:
            quote = f"Цитата из фильма {movie.get('title', 'Неизвестно')}"
        
        if ':' in quote:
            parts = quote.split(':', 1)
            quote_text = parts[1].strip()
            character = parts[0].strip()
        else:
            quote_text = quote
            character = None
        
        return {
            'quote': quote_text,
            'movie_title': movie.get('title', 'Неизвестный фильм'),
            'movie_year': movie.get('year', ''),
            'character': character,
            'is_movie': True
        }
    except:
        return None

def get_random_quote(category='all'):
    global df
    if df is None or len(df) == 0:
        return None
    
    try:
        if category == 'all':
            if random.random() < 0.5 and category != 'movies':
                movie_quote = get_random_movie_quote()
                if movie_quote:
                    return movie_quote
            filtered_df = df
        elif category == 'movies':
            movie_quote = get_random_movie_quote()
            if movie_quote:
                return movie_quote
            filtered_df = df
        elif category == 'books':
            mask = df['author'].apply(is_book_author)
            filtered_df = df[mask]
        elif category in TARGET_CATEGORIES:
            filtered_df = df[df['category'].str.contains(category, case=False, na=False)]
        else:
            filtered_df = df
        
        if len(filtered_df) == 0:
            filtered_df = df
        
        quote_data = filtered_df.sample(1).iloc[0]
        
        final_category = category if category != 'all' else 'all'
        if is_book_author(quote_data['author']):
            final_category = 'books'
        
        return {
            'quote': str(quote_data['quote']),
            'author': str(quote_data['author']),
            'category': str(quote_data['category']),
            'main_category': final_category,
            'is_book': is_book_author(quote_data['author']),
            'is_movie': False
        }
    except:
        return None

print("=" * 60)
print("Инициализация приложения...")
load_quotes()
load_movies_quotes()
print("=" * 60)

@app.route('/')
def index():
    """Главная страница - отдаем ваш index.html"""
    try:
        if os.path.exists('index.html'):
            return send_file('index.html')
        else:
            return "Файл index.html не найден в корневой папке", 404
    except Exception as e:
        return f"Ошибка: {e}", 500


@app.route('/api/quotes/random', methods=['GET'])
def random_quote():
    category = request.args.get('category', 'all')
    
    try:
        quote_data = get_random_quote(category)
        
        if quote_data is None:
            return jsonify({
                'quote': 'Нет доступных цитат',
                'author': 'Система',
                'tags': ['empty'],
                'category': 'all'
            })
        
        if quote_data.get('is_movie'):
            translated_quote = translate_text(quote_data['quote'])
            
            tags_list = ['movie', 'фильм', quote_data['movie_title'].lower().replace(' ', '-')]
            if quote_data.get('character'):
                tags_list.append(quote_data['character'].lower().replace(' ', '-'))
            
            result = {
                'quote': translated_quote,
                'author': quote_data.get('character', 'Персонаж фильма'),
                'book_title': None,
                'movie_title': quote_data['movie_title'],
                'movie_year': quote_data.get('movie_year', ''),
                'tags': tags_list,
                'category': 'movies',
                'is_book': False,
                'is_movie': True
            }
        else:
            translated_quote = translate_text(quote_data['quote'])
            author_name, book_title = parse_book_info(quote_data['author'])
            
            category_str = quote_data['category']
            tags_list = []
            if category_str:
                tags_list = [tag.strip() for tag in str(category_str).split(',') if tag.strip()]
            
            if quote_data['main_category'] != 'all':
                tags_list.append(quote_data['main_category'])
            
            if quote_data['is_book']:
                tags_list.append('book')
                if book_title:
                    normalized_title = book_title.lower().replace(' ', '-').replace("'", '')
                    tags_list.append(normalized_title)
            
            result = {
                'quote': translated_quote,
                'author': author_name,
                'book_title': book_title if book_title else None,
                'movie_title': None,
                'movie_year': None,
                'tags': tags_list,
                'category': quote_data['main_category'],
                'is_book': quote_data['is_book'],
                'is_movie': False
            }
        
        return jsonify(result)
        
    except Exception as e:
        print(f"Ошибка в API /random: {e}")
        return jsonify({
            'quote': 'Ошибка загрузки цитаты',
            'author': 'Система',
            'tags': ['error'],
            'category': 'all'
        })

@app.route('/api/categories', methods=['GET'])
def get_categories():
    return jsonify({
        'categories': TARGET_CATEGORIES,
        'names': CATEGORY_NAMES,
        'total_quotes': len(df) if df is not None else 0,
        'total_movies': len(movies_data) if movies_data is not None else 0
    })

@app.route('/api/stats', methods=['GET'])
def stats():
    try:
        stats_data = {
            'total': int(len(df)) if df is not None else 0,
            'cache_size': int(len(cache.cache)),
            'categories': {}
        }
        
        if df is not None and len(df) > 0:
            for category in TARGET_CATEGORIES:
                try:
                    if category == 'books':
                        mask = df['author'].apply(is_book_author)
                        count = int(mask.sum())
                    elif category == 'movies':
                        count = int(len(movies_data) if movies_data is not None else 0)
                    else:
                        count = int(df['category'].str.contains(category, case=False, na=False).sum())
                    stats_data['categories'][category] = count
                except Exception as e:
                    print(f"Error counting {category}: {e}")
                    stats_data['categories'][category] = 0
        
        return jsonify(stats_data)
    except Exception as e:
        print(f"Stats error: {e}")
        return jsonify({
            'error': 'Failed to get statistics',
            'total': 0,
            'cache_size': 0,
            'categories': {}
        })


@app.route('/<path:filename>')
def serve_files(filename):
    """Отдача всех статических файлов"""
    
    allowed_extensions = {'.html', '.css', '.js', '.png', '.jpg', '.jpeg', '.gif', '.json', '.csv', '.txt'}
    file_ext = os.path.splitext(filename)[1].lower()
    
    if file_ext not in allowed_extensions:
        return "Доступ запрещен", 403
    
    try:
        if filename == 'index.html':
            return send_from_directory('.', 'index.html')
        elif filename in ['style.css', 'script.js', 'common.js', 'requirements.txt', 
                          'translation_cache.json', 'movies_cache.json', 'quotes.csv']:
            return send_from_directory('.', filename)
        
        elif filename.startswith('images/'):
            img_file = filename[7:] 
            return send_from_directory('images', img_file)
        
        elif filename.startswith('pages/'):
            page_file = filename[6:]
            
            if page_file in ['favorites/favorites.html', 'history/history.html', 'profile/profile.html']:
                parts = page_file.split('/')
                return send_from_directory(f'pages/{parts[0]}', parts[1])
            
            elif page_file in ['pages.css', 'pages.js']:
                return send_from_directory('pages', page_file)
            
            elif page_file == 'favorites/favorites.js':
                return send_from_directory('pages/favorites', 'favorites.js')
            elif page_file == 'history/history.js':
                return send_from_directory('pages/history', 'history.js')
            elif page_file == 'profile/profile.js':
                return send_from_directory('pages/profile', 'profile.js')
            
            elif page_file.endswith('.js'):
                js_file = page_file
                if '/' not in js_file:
                    return send_from_directory('pages', js_file)
                else:
                    parts = js_file.split('/')
                    if len(parts) == 2 and parts[1].endswith('.js'):
                        return send_from_directory(f'pages/{parts[0]}', parts[1])
        
        elif filename.startswith('themes/'):
            theme_file = filename[7:] 
            parts = theme_file.split('/')
            if len(parts) >= 2:
                return send_from_directory(f'themes/{parts[0]}', parts[1])
        
        return f"Файл {filename} не найден", 404
        
    except Exception as e:
        print(f"Ошибка при загрузке файла {filename}: {e}")
        return f"Ошибка: {e}", 500


@app.route('/themes/<theme_name>/<filename>')
def serve_theme_file(theme_name, filename):
    """Отдача файлов тем"""
    try:

        theme_dir = f'themes/{theme_name}'
        if not os.path.exists(theme_dir):
    
            theme_dir = 'themes'
            file_path = os.path.join(theme_dir, filename)
            if os.path.exists(file_path):
                return send_from_directory(theme_dir, filename)
            else:
                return f"Тема {theme_name} не найдена", 404
        
        return send_from_directory(theme_dir, filename)
    except Exception as e:
        print(f"Ошибка загрузки файла темы {theme_name}/{filename}: {e}")
        return f"Ошибка сервера", 500

@app.route('/themes/theme-manager.js')
def serve_theme_manager():
    """Отдача менеджера тем"""
    try:
        return send_from_directory('themes', 'theme-manager.js')
    except:
        return "Файл не найден", 404


@app.route('/favorites')
def favorites_page():
    """Страница избранного"""
    try:
        return send_from_directory('pages/favorites', 'favorites.html')
    except:
        return "Страница избранного не найдена", 404

@app.route('/history')
def history_page():
    """Страница истории"""
    try:
        return send_from_directory('pages/history', 'history.html')
    except:
        return "Страница истории не найдена", 404

@app.route('/profile')
def profile_page():
    """Страница профиля"""
    try:
        return send_from_directory('pages/profile', 'profile.html')
    except:
        return "Страница профиля не найдена", 404


if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("СЕРВЕР ЗАПУЩЕН!")
    print("=" * 60)
    print("Доступные URL:")
    print("  http://127.0.0.1:5000/             - Главная страница")
    print("  http://127.0.0.1:5000/favorites    - Избранное")
    print("  http://127.0.0.1:5000/history      - История")
    print("  http://127.0.0.1:5000/profile      - Профиль")
    print("  http://127.0.0.1:5000/api/quotes/random - API цитат")
    print("")
    print("Структура проекта должна содержать:")
    print("  index.html, style.css, script.js, common.js - в корне")
    print("  images/, pages/, themes/ - папки с ресурсами")
    print("  quotes.csv - файл с цитатами")
    print("=" * 60 + "\n")
    
    required_files = ['index.html', 'style.css', 'script.js', 'quotes.csv']
    for file in required_files:
        if os.path.exists(file):
            print(f"{file} найден")
        else:
            print(f"{file} не найден!")
    
    required_folders = ['images', 'pages', 'themes']
    for folder in required_folders:
        if os.path.exists(folder):
            print(f"Папка {folder}/ найдена")
        else:
            print(f"Папка {folder}/ не найдена!")
    
    print("\n" + "=" * 60)
    
    app.run(debug=True, host='127.0.0.1', port=5000, threaded=True)
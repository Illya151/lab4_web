import sys
import requests
from flask import Flask, send_from_directory, request, jsonify

app = Flask(__name__, static_folder='.')

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def static_proxy(path):
    return send_from_directory('.', path)

@app.route('/api')
def proxy_api():
    country_code = request.args.get('country', 'ua')
    
    url = f"http://api.worldbank.org/v2/country/{country_code}?format=json"
    
    try:
        response = requests.get(url, timeout=5)
        data = response.json()
        
        if len(data) > 1 and data[1]:
            raw_result = data[1][0]
            processed_data = {
                'name': raw_result.get('name'),
                'capital': raw_result.get('capitalCity'),
                'region': raw_result.get('region', {}).get('value'),
                'income': raw_result.get('incomeLevel', {}).get('value')
            }
            return jsonify(processed_data)
        else:
            return jsonify({"error": "Країну не знайдено"}), 404
            
    except Exception as e:
        return jsonify({"error": "Помилка при запиті до API"}), 500

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    app.run(port=port)
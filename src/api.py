from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import re
from difflib import SequenceMatcher

app = Flask(__name__)
CORS(app)

# Cơ sở dữ liệu kiến thức bất động sản mở rộng
real_estate_knowledge = {
    "gia nha dat": {
        "answer": "Giá nhà đất phụ thuộc vào vị trí, diện tích và tiện ích xung quanh. Hiện tại tại Hà Nội và TP.HCM giá trung bình từ 30-100 triệu/m2.",
        "variations": ["gia nha", "gia dat", "bao nhieu tien", "chi phi"]
    },
    "thu tuc mua ban nha": {
        "answer": "Thủ tục mua bán nhà gồm: Hợp đồng mua bán, sang tên sổ đỏ, đóng thuế trước bạ và đăng ký biến động.",
        "variations": ["thu tuc", "cach mua nha", "quy trinh mua ban", "giay to"]
    },
    "phap ly du an": {
        "answer": "Cần kiểm tra: Giấy phép xây dựng, giấy tờ quy hoạch, giấy chứng nhận quyền sử dụng đất của chủ đầu tư.",
        "variations": ["phap ly", "tinh phap ly", "ho so phap ly", "kiem tra phap ly"]
    },
    "vay ngan hang": {
        "answer": "Các ngân hàng thường cho vay 50-70% giá trị tài sản, thời hạn 10-20 năm với lãi suất 7-10%/năm.",
        "variations": ["vay mua nha", "lai suat", "vay von", "ngan hang"]
    },
    "dau tu bat dong san": {
        "answer": "Các hình thức đầu tư phổ biến: Mua đi bán lại, cho thuê, đầu tư vào các dự án phân lô.",
        "variations": ["dau tu", "cach dau tu", "kinh doanh bat dong san", "loi nhuan"]
    },
    "kinh nghiem mua nha": {
        "answer": "1. Xác định nhu cầu 2. Kiểm tra pháp lý 3. Khảo sát nhiều nơi 4. Đàm phán giá 5. Kiểm tra hạ tầng xung quanh",
        "variations": ["meo mua nha", "huong dan mua nha", "luu y khi mua nha", "can biet khi mua nha"]
    }
}

def remove_accents(input_str):
    s1 = u'ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹ'
    s0 = u'AAAAEEEIIOOOOUUYaaaaeeeiioooouuyAaDdIiUuOoUuAaAaAaAaAaAaAaAaAaAaAaAaEeEeEeEeEeEeEeEeIiIiOoOoOoOoOoOoOoOoOoOoOoOoUuUuUuUuUuUuUuYyYyYyYy'
    s = ''
    for c in input_str:
        if c in s1:
            s += s0[s1.index(c)]
        else:
            s += c
    return s

def normalize_text(text):
    # Chuyển về chữ thường, bỏ dấu và ký tự đặc biệt
    text = text.lower()
    text = remove_accents(text)
    text = re.sub(r'[^\w\s]', '', text)
    return text

def find_best_match(question):
    question = normalize_text(question)
    best_match = None
    highest_score = 0
    
    for key in real_estate_knowledge:
        # Kiểm tra từ khóa chính
        score = SequenceMatcher(None, question, key).ratio()
        
        # Kiểm tra các biến thể
        for variant in real_estate_knowledge[key]["variations"]:
            variant_score = SequenceMatcher(None, question, variant).ratio()
            if variant_score > score:
                score = variant_score
        
        if score > highest_score:
            highest_score = score
            best_match = key
    
    return best_match if highest_score > 0.6 else None

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data['message']
    
    # Xử lý câu chào hỏi
    greetings = ["xin chao", "hello", "hi", "chao"]
    normalized_message = normalize_text(user_message)
    if any(greet in normalized_message for greet in greetings):
        return jsonify({
            'response': "Xin chào! Tôi là chatbot tư vấn bất động sản. Bạn cần hỗ trợ thông tin gì ạ?",
            'status': 'success'
        })
    
    # Tìm câu trả lời phù hợp
    best_match = find_best_match(user_message)
    
    if best_match:
        response = real_estate_knowledge[best_match]["answer"]
    else:
        # Gợi ý các chủ đề có thể hỏi
        topics = list(real_estate_knowledge.keys())
        response = f"Tôi không hiểu câu hỏi của bạn. Bạn có thể hỏi về: {', '.join(topics[:3])},..."
    
    return jsonify({
        'response': response,
        'status': 'success'
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
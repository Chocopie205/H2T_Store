#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
migrate_categories_and_products.py
Chuẩn hoá bảng categories và liên kết category_id trong bảng products cho CSDL H2T Store.
"""

import sqlite3
import os
import sys

# Đảm bảo in UTF-8 trên Windows console
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'h2tstore.db')
TEST_DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'test_h2tstore.db')

CATEGORIES_DATA = [
    # 1. ROOTS (3)
    ('men', 'Thời Trang Nam', 'nam', 'MEN', None),
    ('women', 'Thời Trang Nữ', 'nu', 'WOMEN', None),
    ('accessories', 'Phụ Kiện Tối Giản', 'phu-kien', 'UNISEX', None),

    # 2. GROUPS - MEN (4)
    ('group-m-ao-nam', 'Áo Nam', 'ao-nam', 'MEN', 'men'),
    ('group-m-quan-nam', 'Quần Nam', 'quan-nam', 'MEN', 'men'),
    ('group-m-ao-khoac-nam', 'Áo Khoác Nam', 'ao-khoac-nam', 'MEN', 'men'),
    ('group-m-mac-nha-the-thao', 'Mặc Nhà & Thể Thao', 'mac-nha-the-thao', 'MEN', 'men'),

    # 3. ITEMS - MEN (14)
    ('m-tshirts', 'Áo Thun & Polo', 'ao-thun', 'MEN', 'group-m-ao-nam'),
    ('m-shirts', 'Áo Sơ Mi', 'ao-so-mi', 'MEN', 'group-m-ao-nam'),
    ('m-sweatshirts', 'Áo Nỉ & Hoodie', 'ao-ni-hoodie', 'MEN', 'group-m-ao-nam'),
    ('m-knitwear', 'Áo Len & Cardigan', 'ao-len-cardigan', 'MEN', 'group-m-ao-nam'),

    ('m-jeans', 'Quần Jean & Denim', 'quan-jean', 'MEN', 'group-m-quan-nam'),
    ('m-chinos', 'Quần Kaki & Quần Âu', 'quan-kaki-chino', 'MEN', 'group-m-quan-nam'),
    ('m-shorts', 'Quần Short', 'quan-short', 'MEN', 'group-m-quan-nam'),
    ('m-joggers', 'Quần Jogger & Thể Thao', 'quan-jogger', 'MEN', 'group-m-quan-nam'),

    ('m-windbreakers', 'Áo Khoác Gió & Phao', 'ao-khoac-gio', 'MEN', 'group-m-ao-khoac-nam'),
    ('m-blazers', 'Áo Blazer & Vest', 'blazer-vest', 'MEN', 'group-m-ao-khoac-nam'),
    ('m-bomber', 'Áo Bomber & Khoác Bò', 'ao-bomber-denim', 'MEN', 'group-m-ao-khoac-nam'),

    ('m-loungewear', 'Đồ Mặc Nhà & Pyjama', 'do-mac-nha-pyjama', 'MEN', 'group-m-mac-nha-the-thao'),
    ('m-sportswear', 'Đồ Thể Thao Nam', 'do-the-thao', 'MEN', 'group-m-mac-nha-the-thao'),
    ('m-underwear', 'Đồ Lót & Tất Vớ', 'quan-boxer', 'MEN', 'group-m-mac-nha-the-thao'),

    # 4. GROUPS - WOMEN (4)
    ('group-w-ao-dam-nu', 'Áo & Đầm Nữ', 'ao-dam-nu', 'WOMEN', 'women'),
    ('group-w-quan-nu', 'Quần Nữ', 'quan-nu', 'WOMEN', 'women'),
    ('group-w-ao-khoac-nu', 'Áo Khoác Nữ', 'ao-khoac-nu', 'WOMEN', 'women'),
    ('group-w-mac-nha-noi-y', 'Mặc Nhà & Nội Y', 'mac-nha-noi-y', 'WOMEN', 'women'),

    # 5. ITEMS - WOMEN (14)
    ('w-dresses', 'Đầm Liền & Chân Váy', 'dam-lien', 'WOMEN', 'group-w-ao-dam-nu'),
    ('w-shirts', 'Áo Sơ Mi & Áo Kiểu', 'ao-so-mi-nu', 'WOMEN', 'group-w-ao-dam-nu'),
    ('w-tshirts', 'Áo Thun & Croptop', 'ao-thun-nu', 'WOMEN', 'group-w-ao-dam-nu'),
    ('w-knitwear', 'Áo Len & Dệt Kim', 'ao-len-det-kim', 'WOMEN', 'group-w-ao-dam-nu'),

    ('w-jeans', 'Quần Jean Nữ', 'quan-jean-nu', 'WOMEN', 'group-w-quan-nu'),
    ('w-trousers', 'Quần Tây & Ống Rộng', 'quan-tay-ong-suong', 'WOMEN', 'group-w-quan-nu'),
    ('w-chinos', 'Quần Kaki & Baggy', 'quan-kaki-baggy', 'WOMEN', 'group-w-quan-nu'),
    ('w-shorts', 'Quần Short Nữ', 'quan-short-nu', 'WOMEN', 'group-w-quan-nu'),

    ('w-blazers', 'Áo Blazer & Vest Nữ', 'blazer-nu', 'WOMEN', 'group-w-ao-khoac-nu'),
    ('w-cardigans', 'Áo Khoác Cardigan', 'cardigan-nu', 'WOMEN', 'group-w-ao-khoac-nu'),
    ('w-downjackets', 'Áo Khoác Gió & Phao', 'ao-khoac-phao-nu', 'WOMEN', 'group-w-ao-khoac-nu'),

    ('w-loungewear', 'Đồ Mặc Nhà & Pyjama', 'pyjama-nu', 'WOMEN', 'group-w-mac-nha-noi-y'),
    ('w-activewear', 'Đồ Tập Gym & Yoga', 'do-tap-gym-yoga', 'WOMEN', 'group-w-mac-nha-noi-y'),
    ('w-bralettes', 'Đồ Lót & Bralette', 'ao-lot-bralette', 'WOMEN', 'group-w-mac-nha-noi-y'),

    # 6. GROUPS - ACCESSORIES (4)
    ('group-a-tui-balo', 'Túi & Balo', 'tui-balo', 'UNISEX', 'accessories'),
    ('group-a-mu-non', 'Mũ & Nón', 'mu-non', 'UNISEX', 'accessories'),
    ('group-a-that-lung-vi', 'Thắt Lưng & Ví', 'that-lung-vi', 'UNISEX', 'accessories'),
    ('group-a-giay-dep-vo', 'Giày & Tất Vớ', 'giay-dep-vo', 'UNISEX', 'accessories'),

    # 7. ITEMS - ACCESSORIES (8)
    ('acc-bags', 'Túi Tote & Canvas', 'tui-tote-canvas', 'UNISEX', 'group-a-tui-balo'),
    ('acc-crossbody', 'Túi Đeo Chéo Mini', 'tui-deo-cheo', 'UNISEX', 'group-a-tui-balo'),

    ('acc-hats', 'Mũ Lưỡi Trai Cotton', 'mu-luoi-trai', 'UNISEX', 'group-a-mu-non'),
    ('acc-bucket', 'Mũ Bucket Chống Nắng', 'mu-bucket', 'UNISEX', 'group-a-mu-non'),

    ('acc-belts', 'Thắt Lưng Da Thật', 'that-lung-da', 'UNISEX', 'group-a-that-lung-vi'),
    ('acc-wallet', 'Ví Da Gập Tối Giản', 'vi-da-nho-gon', 'UNISEX', 'group-a-that-lung-vi'),

    ('acc-shoes', 'Giày Sneaker Canvas', 'giay-sneaker', 'UNISEX', 'group-a-giay-dep-vo'),
    ('acc-socks', 'Tất Vớ Khử Mùi Ag+', 'tat-khang-khuan', 'UNISEX', 'group-a-giay-dep-vo'),
]

# Ánh xạ từ các sub_category hiện có (bao gồm cả biến thể cũ) sang Category ID
SUB_CATEGORY_TO_CAT_ID = {
    # Men
    'ao-thun': 'm-tshirts',
    'ao-thun-nam': 'm-tshirts',
    'm-tshirts': 'm-tshirts',
    'ao-so-mi': 'm-shirts',
    'ao-so-mi-nam': 'm-shirts',
    'm-shirts': 'm-shirts',
    'ao-ni-hoodie': 'm-sweatshirts',
    'ao-ni-hoodie-nam': 'm-sweatshirts',
    'm-sweatshirts': 'm-sweatshirts',
    'ao-len-cardigan': 'm-knitwear',
    'ao-len-nam': 'm-knitwear',
    'm-knitwear': 'm-knitwear',

    'quan-jean': 'm-jeans',
    'quan-jean-nam': 'm-jeans',
    'm-jeans': 'm-jeans',
    'quan-kaki-chino': 'm-chinos',
    'quan-kaki-nam': 'm-chinos',
    'm-chinos': 'm-chinos',
    'quan-short': 'm-shorts',
    'quan-short-nam': 'm-shorts',
    'quan-shorts-nam': 'm-shorts',
    'm-shorts': 'm-shorts',
    'quan-jogger': 'm-joggers',
    'quan-jogger-nam': 'm-joggers',
    'm-joggers': 'm-joggers',

    'ao-khoac-gio': 'm-windbreakers',
    'ao-khoac-gio-nam': 'm-windbreakers',
    'm-windbreakers': 'm-windbreakers',
    'blazer-vest': 'm-blazers',
    'ao-blazer-nam': 'm-blazers',
    'm-blazers': 'm-blazers',
    'ao-bomber-denim': 'm-bomber',
    'ao-bomber-nam': 'm-bomber',
    'm-bomber': 'm-bomber',

    'do-mac-nha-pyjama': 'm-loungewear',
    'do-mac-nha-nam': 'm-loungewear',
    'm-loungewear': 'm-loungewear',
    'do-the-thao': 'm-sportswear',
    'do-the-thao-nam': 'm-sportswear',
    'm-sportswear': 'm-sportswear',
    'quan-boxer': 'm-underwear',
    'quan-lot-boxer-nam': 'm-underwear',
    'm-underwear': 'm-underwear',

    # Women
    'dam-lien': 'w-dresses',
    'dam-lien-nu': 'w-dresses',
    'w-dresses': 'w-dresses',
    'ao-so-mi-nu': 'w-shirts',
    'w-shirts': 'w-shirts',
    'ao-thun-nu': 'w-tshirts',
    'w-tshirts': 'w-tshirts',
    'ao-len-det-kim': 'w-knitwear',
    'ao-det-kim-nu': 'w-knitwear',
    'w-knitwear': 'w-knitwear',

    'quan-jean-nu': 'w-jeans',
    'w-jeans': 'w-jeans',
    'quan-tay-ong-suong': 'w-trousers',
    'quan-tay-nu': 'w-trousers',
    'w-trousers': 'w-trousers',
    'quan-kaki-baggy': 'w-chinos',
    'quan-kaki-nu': 'w-chinos',
    'w-chinos': 'w-chinos',
    'quan-short-nu': 'w-shorts',
    'w-shorts': 'w-shorts',

    'blazer-nu': 'w-blazers',
    'ao-blazer-nu': 'w-blazers',
    'w-blazers': 'w-blazers',
    'cardigan-nu': 'w-cardigans',
    'ao-cardigan-nu': 'w-cardigans',
    'w-cardigans': 'w-cardigans',
    'ao-khoac-phao-nu': 'w-downjackets',
    'w-downjackets': 'w-downjackets',

    'pyjama-nu': 'w-loungewear',
    'do-mac-nha-nu': 'w-loungewear',
    'w-loungewear': 'w-loungewear',
    'do-tap-gym-yoga': 'w-activewear',
    'do-tap-yoga-nu': 'w-activewear',
    'w-activewear': 'w-activewear',
    'ao-lot-bralette': 'w-bralettes',
    'ao-lot-bralette-nu': 'w-bralettes',
    'w-bralettes': 'w-bralettes',

    # Accessories
    'tui-tote-canvas': 'acc-bags',
    'tui-xach': 'acc-bags',
    'acc-bags': 'acc-bags',
    'tui-deo-cheo': 'acc-crossbody',
    'acc-crossbody': 'acc-crossbody',

    'mu-luoi-trai': 'acc-hats',
    'mu-khan': 'acc-hats',
    'acc-hats': 'acc-hats',
    'mu-bucket': 'acc-bucket',
    'acc-bucket': 'acc-bucket',

    'that-lung-da': 'acc-belts',
    'that-lung': 'acc-belts',
    'acc-belts': 'acc-belts',
    'vi-da-nho-gon': 'acc-wallet',
    'acc-wallet': 'acc-wallet',

    'giay-sneaker': 'acc-shoes',
    'giay-dep': 'acc-shoes',
    'acc-shoes': 'acc-shoes',
    'tat-khang-khuan': 'acc-socks',
    'acc-socks': 'acc-socks',
}


def migrate_db(db_path):
    if not os.path.exists(db_path):
        print(f"[SKIP] CSDL không tồn tại: {db_path}")
        return

    print(f"\n==========================================")
    print(f"Bắt đầu migration CSDL: {db_path}")
    print(f"==========================================")

    conn = sqlite3.connect(db_path)
    c = conn.cursor()

    # 1. Chuẩn hoá bảng categories
    print("-> 1. Cập nhật bảng categories...")
    c.execute("PRAGMA foreign_keys = OFF;")
    c.execute("""
        CREATE TABLE IF NOT EXISTS categories (
            id VARCHAR(255) PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            slug VARCHAR(255) NOT NULL,
            gender VARCHAR(255),
            parent_id VARCHAR(255) REFERENCES categories(id)
        );
    """)
    c.execute("DELETE FROM categories;")
    for item in CATEGORIES_DATA:
        c.execute("""
            INSERT INTO categories (id, name, slug, gender, parent_id)
            VALUES (?, ?, ?, ?, ?)
        """, item)
    c.execute("SELECT COUNT(*) FROM categories;")
    cat_count = c.fetchone()[0]
    print(f"   ✓ Đã nạp thành công {cat_count} danh mục vào bảng categories (yêu cầu: 51).")

    # 2. Đảm bảo bảng products có cột category_id
    print("-> 2. Kiểm tra cột category_id trong bảng products...")
    c.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='products';")
    if not c.fetchone():
        print("   [INFO] Bảng products chưa tồn tại trong CSDL này (sẽ do Hibernate tạo tự động). Bỏ qua bước cập nhật products.")
        conn.commit()
        conn.close()
        return

    c.execute("PRAGMA table_info(products);")
    columns = [row[1] for row in c.fetchall()]
    if 'category_id' not in columns:
        print("   + Thêm cột category_id vào bảng products...")
        c.execute("ALTER TABLE products ADD COLUMN category_id TEXT REFERENCES categories(id);")
        print("   ✓ Đã thêm cột category_id.")
    else:
        print("   ✓ Cột category_id đã tồn tại.")

    # 3. Tra cứu nhanh thông tin category để đồng bộ sang products
    c.execute("""
        SELECT 
            i.id, i.name, i.slug, i.gender,
            g.name AS group_name, g.slug AS group_slug,
            r.gender AS root_gender
        FROM categories i
        LEFT JOIN categories g ON i.parent_id = g.id
        LEFT JOIN categories r ON g.parent_id = r.id
        WHERE i.parent_id IS NOT NULL AND g.parent_id IS NOT NULL;
    """)
    cat_lookup = {}
    for row in c.fetchall():
        cat_lookup[row[0]] = {
            'id': row[0],
            'name': row[1],
            'slug': row[2],
            'gender': row[6] if row[6] else row[3],
            'group_name': row[4],
            'group_slug': row[5]
        }

    # 4. Quét và cập nhật từng sản phẩm
    print("-> 3. Ánh xạ và cập nhật toàn bộ sản phẩm...")
    c.execute("SELECT id, name, gender, product_group, group_slug, sub_category, sub_category_name FROM products;")
    products = c.fetchall()
    updated_count = 0

    for p in products:
        p_id, p_name, p_gender, p_group, p_group_slug, p_sub_cat, p_sub_cat_name = p
        
        # Tìm category_id phù hợp
        sub_clean = (p_sub_cat or '').strip().lower()
        matched_cat_id = SUB_CATEGORY_TO_CAT_ID.get(sub_clean)
        
        if not matched_cat_id and p_sub_cat_name:
            for cid, cinfo in cat_lookup.items():
                if cinfo['name'].lower() == p_sub_cat_name.lower():
                    matched_cat_id = cid
                    break

        if not matched_cat_id:
            print(f"   [CẢNH BÁO] Không tìm thấy category cho sản phẩm: {p_id} ({p_name}) - sub: {p_sub_cat}")
            continue

        cat_info = cat_lookup.get(matched_cat_id)
        if not cat_info:
            print(f"   [LỖI] Không tìm thấy thông tin chi tiết cho cat_id: {matched_cat_id}")
            continue

        target_gender = cat_info['gender']
        if p_gender == 'ACCESSORIES' or cat_info['gender'] == 'UNISEX':
            target_gender = 'ACCESSORIES'

        c.execute("""
            UPDATE products
            SET category_id = ?,
                sub_category = ?,
                sub_category_name = ?,
                product_group = ?,
                group_slug = ?,
                gender = ?
            WHERE id = ?;
        """, (
            matched_cat_id,
            cat_info['slug'],
            cat_info['name'],
            cat_info['group_name'],
            cat_info['group_slug'],
            target_gender,
            p_id
        ))
        updated_count += 1
        print(f"   [MIGRATE] {p_id} ({p_name}) -> cat: {matched_cat_id} ({cat_info['slug']}), group: {cat_info['group_slug']}")

    conn.commit()
    c.execute("PRAGMA foreign_keys = ON;")

    # 5. Kiểm tra toàn vẹn dữ liệu
    c.execute("SELECT COUNT(*) FROM products WHERE category_id IS NULL;")
    null_cat_count = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM products;")
    total_prod = c.fetchone()[0]

    print(f"\n-> 4. Kết quả kiểm tra toàn vẹn:")
    print(f"   ✓ Tổng số sản phẩm: {total_prod}")
    print(f"   ✓ Số sản phẩm đã ánh xạ category_id: {updated_count}")
    print(f"   ✓ Số sản phẩm thiếu category_id: {null_cat_count} (Yêu cầu: 0)")

    conn.close()
    print(f"Hoàn tất migration cho: {db_path}\n")


if __name__ == '__main__':
    migrate_db(DB_PATH)
    if os.path.exists(TEST_DB_PATH):
        migrate_db(TEST_DB_PATH)

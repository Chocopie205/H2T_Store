#!/bin/bash
# H2T Store - Script reset database SQLite để nạp lại dữ liệu seed sạch
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
rm -f "$SCRIPT_DIR/data/h2tstore.db" "$SCRIPT_DIR/data/h2tstore.db-journal"
echo "Đã xóa database, chạy lại mvn spring-boot:run để seed dữ liệu sạch."

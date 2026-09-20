@echo off
chcp 65001 >nul
del /f /q "%~dp0data\h2tstore.db" "%~dp0data\h2tstore.db-journal" 2>nul
echo Đã xóa database, chạy lại mvn spring-boot:run để seed dữ liệu sạch.

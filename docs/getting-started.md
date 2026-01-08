<div dir="rtl" style="text-align: right;">

# 🚀 מדריך התקנה והתחלה (Getting Started)

מדריך זה ילווה אותך בתהליך ההתקנה הראשוני של ה-CLI, חיבור ל-Gateway והתחברות למערכת.

## 📦 התקנה

יש לשכפל את הפרויקט ולהתקין תלויות:

```bash
git clone https://github.com/TzoharLary/base44-cli.git
cd base44-cli
npm install
npm link
```

## ⚙️ הגדרות ראשוניות (Setup)

ה-CLI פועל בתצורת Gateway בלבד (Thin Client). עליך להגדיר את משתני הסביבה כדי לחבר אותו לפונקציית ה-Gateway שלך ב-Base44.

### 1. אתחול פרויקט
הרץ את הפקודה `init` כדי ליצור קובץ `.env` בסיסי בתיקייה הנוכחית:

```bash
b44cli init
```
פקודה זו יוצרת תיקיית `.base44` (אם לא קיימת) וקובץ `.env` עם הגדרות ברירת מחדל.

### 2. עריכת הגדרות
פתח את קובץ ה-`.env` שנוצר והגדר את המשתנים הבאים:

```ini
# Gateway URL (Deploy 'cliGatewayThin' function first)
BASE44_GATEWAY_URL=https://<your-base44-domain>/_functions/cliGatewayThin

# Authentication (Optional for read-only if public, required for writes)
ACCESS_TOKEN=your-access-token
```

### 3. בדיקת הגדרות (`env`)
כדי לוודא שההגדרות נטענו כהלכה:

```bash
b44cli env
```
פקודה זו תציג את ה-URL של ה-Gateway, את סטטוס הטוקן (קיים/חסר), ואת מצב ה-SDK.

## 🔐 אימות והתחברות (`auth`)

ה-CLI תומך במספר פקודות לניהול משתמשים ואימות.

### התחברות (`login`)
התחברות באמצעות אימייל וסיסמה (מול המערכת של Base44):

```bash
b44cli auth login -e user@example.com -p password123
```
הפקודה תשמור את ה-Token שהתקבל בקובץ ה-`.env` המקומי ותאפשר גישה לפעולות המוגבלות למשתמשים רשומים.

### הרשמה (`register`)
יצירת משתמש חדש במערכת:

```bash
b44cli auth register -e newuser@example.com -p securepass
```
ניתן להוסיף קוד הפניה עם `-r <code>`.

### בדיקת סטטוס ("מי אני")
לקבלת פרטי המשתמש המחובר:

```bash
b44cli auth me
```
או לבדיקה בוליאנית האם אתה מחובר:
```bash
b44cli auth check
```

---
[חזרה לתוכן העניינים](../README.md)
</div>

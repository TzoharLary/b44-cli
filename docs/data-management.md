<div dir="rtl" style="text-align: right;">

# 🗃️ ניהול נתונים (Data Management)

ה-CLI מספק יכולות CRUD (Create, Read, Update, Delete) מלאות לניהול ישויות ב-Base44.

## 📖 קריאת נתונים (`query`)

הפקודה `query` מאפשרת שליפת נתונים עם סינונים מתקדמים.

#### תחביר בסיסי
```bash
b44cli query -e <EntityName> [options]
```

#### דוגמאות שימוש:

1.  **שליפת טבלה:** שליפת 10 רשומות אחרונות כטבלה.
    ```bash
    b44cli query -e Products -l 10 -o table
    ```

2.  **סינון פשוט:** שליפת רשומות שבהן הסטטוס הוא 'active'.
    ```bash
    b44cli query -e Users --filter '{"status": "active"}'
    ```

3.  **חיפוש לפי ID:**
    ```bash
    b44cli query -e Orders --id "order-12345"
    ```

4.  **בחירת שדות ספציפיים (`select`):**
    ```bash
    b44cli query -e Articles --select "id,title,author"
    ```

5.  **שמירה לקובץ:**
    ```bash
    b44cli query -e Logs --save ./output/logs.json
    ```

---

## ➕ יצירת נתונים (`create`)

יצירת רשומות חדשות בישות.

#### תחביר בסיסי
```bash
b44cli create -e <EntityName> [options]
```

#### דוגמאות:

1.  **יצירה מ-JSON inline:**
    ```bash
    b44cli create -e Tasks -d '{"title": "New Task", "priority": 1}'
    ```

2.  **יצירה מקובץ:**
    ```bash
    b44cli create -e Users --data-file ./new_user.json
    ```

---

## ✏️ עדכון נתונים (`update`)

עדכון רשומה קיימת לפי ID.

#### תחביר בסיסי
```bash
b44cli update -e <EntityName> --id <RecordID> [options]
```

#### דוגמאות:

1.  **עדכון שדה בודד:**
    ```bash
    b44cli update -e Products --id "prod-1" -d '{"price": 99.9}'
    ```

2.  **עדכון תוכן מקובץ טקסט (למשל Markdown):**
    ```bash
    b44cli update -e Docs --id "doc-1" --raw-file ./content.md --raw-field "body"
    ```

---

## 🗑️ מחיקת נתונים (`delete`)

מחיקת רשומות מהדאטהבייס. **זהירות: הפעולה בלתי הפיכה.**

#### תחביר בסיסי
```bash
b44cli delete -e <EntityName> [options]
```

#### דוגמאות:

1.  **מחיקה לפי ID:**
    ```bash
    b44cli delete -e Comments --id "c-123"
    ```

2.  **מחיקה מרובה לפי פילטר (Bulk Delete):**
    מחיקת כל הניסיונות הכושלים:
    ```bash
    b44cli delete -e Logs --filter '{"status": "error"}'
    ```

---
[חזרה לתוכן העניינים](../README.md)
</div>

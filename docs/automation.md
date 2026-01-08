<div dir="rtl" style="text-align: right;">

# ⚡ אוטומציה ואינטגרציות (Automation & Integrations)

מדריך זה מכסה את היכולות המתקדמות של ה-CLI: הרצת צינורות נתונים (Pipelines), הפעלת פונקציות Backend, וחיבור למערכות חיצוניות.

## 🔄 צינורות נתונים (`pipe`)

הפקודה `pipe` מאפשרת להעביר נתונים ממקור ליעד, תוך כדי ביצוע טרנספורמציות. שימושי למיגרציות, גיבויים, או שינויי מבנה (ETL).

#### תחביר בסיסי
```bash
b44cli pipe -e <SourceEntity> [options]
```

#### ארגומנטים מרכזיים:
*   `-e, --entity`: ישות המקור.
*   `--target`: ישות היעד (אם רוצים לכתוב).
*   `-t, --transform`: הגדרת מיפוי שדות. פורמט: `sourceField:targetField,!excludeField`.
*   `--dry-run`: הרצה "יבשה" ללא כתיבה בפועל (לצורך בדיקה).

#### דוגמאות:

1.  **העתקת נתונים בין ישויות עם שינוי שם שדה:**
    העתקה מ-`OldPosts` ל-`Posts`, שינוי `content` ל-`body`, והתעלמות משדה `legacy_id`.
    ```bash
    b44cli pipe -e OldPosts --target Posts --transform "content:body,!legacy_id"
    ```

2.  **יצוא מסונן לקובץ JSON:**
    ```bash
    b44cli pipe -e Users --filter '{"active": true}' --save ./active_users.json
    ```

---

## λ הפעלת פונקציות (`func`)

הפקודה `func` מאפשרת להפעיל פונקציות Backend (Cloud Functions) שרצות בצד השרת של Base44.

#### תחביר
```bash
b44cli func <FunctionName> -d <JSON>
```

#### דוגמאות:

1.  **הפעלת דוח שבועי:**
    ```bash
    b44cli func generateWeeklyReport -d '{"week": 42, "year": 2024}'
    ```

---

## 🔌 אינטגרציות (`int` / `conn`)

ה-CLI תומך בהפעלת אינטגרציות חיצוניות (כגון שליחת אימייל, חיבור ל-Slack וכו').

#### ניהול חיבורים (`conn`)
קבלת Access Token עבור שירות מחובר:

```bash
b44cli conn google
```

#### הפעלת אינטגרציה (`int`)
הפעלת נקודת קצה (Endpoint) של חבילת אינטגרציה.

```bash
b44cli int gmail sendEmail -d '{"to": "user@co.il", "subject": "Hello", "body": "World"}'
```

---
[חזרה לתוכן העניינים](../README.md)
</div>

<div dir="rtl" style="text-align: right;">

# 🤖 ניהול סוכנים (AI Agents)

ה-CLI מאפשר לנהל שיחות עם סוכני AI, לצפות בהיסטוריית שיחות וליצור אינטראקציות חדשות. יכולת זו שימושית במיוחד לבדיקת בוטים ומערכות צ'אט.

## פקודות (`agents`)

#### רשימת שיחות (`list`)
הצגת רשימת כל השיחות הקיימות במערכת.

```bash
b44cli agents list -l 5
```

#### קבלת שיחה ספציפית (`get`)
שליפת תוכן מלא של שיחה (כולל ההודעות) לפי ID.

```bash
b44cli agents get <ConversationID>
```

#### יצירת שיחה חדשה (`create`)
התחלת שיחה חדשה מול סוכן ספציפי.

```bash
b44cli agents create <AgentName>
```

#### שליחת הודעה (`send`)
שליחת הודעת טקסט לתוך שיחה קיימת.

```bash
b44cli agents send <ConversationID> "Hello, agent!"
```

#### קבלת קישור לוואטסאפ (`whatsapp`)
קבלת הקישור (Deep Link) להתחלת שיחה עם הסוכן בוואטסאפ (אם מוגדר).

```bash
b44cli agents whatsapp <AgentName>
```

---
[חזרה לתוכן העניינים](../README.md)
</div>

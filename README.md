# Vino & Stübchen – Gastro-Teamportal

Mobilfähige Website für den gemeinsamen Schichtplan und Veranstaltungen. Räume: **Vino** und **Stübchen**. Teammitglieder können Schichten und Events eintragen, bearbeiten und löschen.

## Einrichtung
1. Supabase-Projekt erstellen: https://supabase.com
2. Den Inhalt von `schema.sql` im Supabase SQL Editor ausführen.
3. `config.example.js` als `config.js` speichern und Project URL + anon/publishable key eintragen.
4. `index.html`, `config.js` und `schema.sql` auf einem statischen Webhoster veröffentlichen.

**Achtung:** In dieser offenen Version kann jeder mit dem Link Daten lesen, eintragen, ändern und löschen. Keine vertraulichen Daten eintragen. Niemals den Supabase service_role-Key im Browser verwenden.

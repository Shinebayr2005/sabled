---
"sabled": patch
---

Dates and numbers are written faster. Each `Intl` formatter is made once and used again, also after the computer moves to another time zone. DatePicker had become slower to draw again in 0.9.35; NumberFormatter, Statistic, Calendar and the other date and number components are faster than before.

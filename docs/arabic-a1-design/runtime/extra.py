# -*- coding: utf-8 -*-
"""Authored reading checks added after the first A1 pass (one per lesson 1-7).

Keys are the stable check ids from the frozen inventory; the generator emits
these bodies verbatim so every lesson carries a reading-comprehension item of
its own instead of a second copy of a skill task.
"""

EXTRA = {
    "ar-a1-01-c4": dict(
        skill="reading",
        prompt="این جمله را بخوان؛ گوینده چه چیزی دربارهٔ خودش می‌گوید؟",
        source="أَنَا إِيرَانِي، مِنْ طِهْرَانْ.",
        options=["ایرانی است و از تهران است", "در دبی زندگی می‌کند", "دانشجوی دانشگاه است"],
        answers=["ایرانی است و از تهران است"],
        explanation="«إِيرَانِي» یعنی ایرانی؛ «مِنْ طِهْرَانْ» یعنی از تهران.",
    ),
    "ar-a1-13-c4": dict(
        skill="reading",
        prompt="این جمله را بخوان؛ دفتر مال کیست؟",
        source="هَذَا دَفْتَرِي، مُب دَفْتَرَكْ.",
        options=["مال من است، نه مال تو", "مال تو است", "مال هیچ‌کس نیست"],
        answers=["مال من است، نه مال تو"],
        explanation="«دَفْتَرِي» دفتر من است و «مُب دَفْتَرَكْ» یعنی نه دفتر تو.",
    ),
    "ar-a1-02-c4": dict(
        skill="reading",
        prompt="این جمله را بخوان؛ خانه چند اتاق دارد؟",
        source="إِيهْ، فِيهِ أَرْبَعْ غُرَفْ.",
        options=["چهار اتاق", "سه اتاق", "یک اتاق"],
        answers=["چهار اتاق"],
        explanation="«أَرْبَعْ» چهار است و «غُرَفْ» جمع «غُرْفَةْ» یعنی اتاق‌ها.",
    ),
    "ar-a1-03-c4": dict(
        skill="reading",
        prompt="این جمله را بخوان؛ برادر گوینده کجا درس می‌خواند؟",
        source="أُخُويْ يِدْرُسْ فِي الْجَامْعَةْ.",
        options=["در دانشگاه", "در مدرسه", "در شرکت"],
        answers=["در دانشگاه"],
        explanation="«الْجَامْعَةْ» دانشگاه است؛ «يِدْرُسْ» یعنی درس می‌خواند.",
    ),
    "ar-a1-04-c4": dict(
        skill="reading",
        prompt="این جمله را بخوان؛ کلید کجاست؟",
        source="الْمِفْتَاحْ فِي الدُّرْجْ.",
        options=["در کشو", "روی میز", "زیر صندلی"],
        answers=["در کشو"],
        explanation="«فِي» یعنی در؛ «الدُّرْجْ» یعنی کشو.",
    ),
    "ar-a1-05-c4": dict(
        skill="reading",
        prompt="این جمله را بخوان؛ گوینده چه وقتی به خانه برمی‌گردد؟",
        source="أَرْجَعْ الْبَيْتْ بَعْدَ الْعَصِرْ.",
        options=["بعد از عصر", "صبح زود", "بعد از شام"],
        answers=["بعد از عصر"],
        explanation="«بَعْدَ الْعَصِرْ» یعنی بعد از عصر؛ «أَرْجَعْ» یعنی برمی‌گردم.",
    ),
    "ar-a1-06-c4": dict(
        skill="reading",
        prompt="این جمله را بخوان؛ قرار ساعت چند است؟",
        source="مَوْعِدْنَا السَّاعَةْ خَمْسَةْ.",
        options=["ساعت پنج", "ساعت سه", "ساعت ده"],
        answers=["ساعت پنج"],
        explanation="«مَوْعِدْنَا» یعنی قرارمان و «السَّاعَةْ خَمْسَةْ» یعنی ساعت پنج.",
    ),
}

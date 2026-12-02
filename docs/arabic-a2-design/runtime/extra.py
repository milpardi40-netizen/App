# -*- coding: utf-8 -*-
"""Authored reading checks added after the first A2 pass (lessons 1 and 8).

Keys are stable check ids from the frozen inventory; bodies are emitted verbatim
so the second reading item of a lesson is not a copy of its skill task.
"""

EXTRA = {
    "ar-a2-01-c4": dict(
        prompt="این جمله را بخوان؛ گوینده چند ساعت می‌خوابد؟",
        source="أَنَامْ مَا يِزِيدْ عَنْ سَبْعْ سَاعَاتْ.",
        options=["بیشتر از هفت ساعت نمی‌خوابد", "همیشه هشت ساعت می‌خوابد", "کمتر از پنج ساعت می‌خوابد"],
        answers=["بیشتر از هفت ساعت نمی‌خوابد"],
        explanation="«مَا يِزِيدْ عَنْ» یعنی بیشتر از ... نمی‌شود؛ سقف خواب هفت ساعت است.",
    ),
    "ar-a2-08-c4": dict(
        prompt="این جمله را بخوان؛ امتحان کِی است؟",
        source="عِنْدِي اِمْتِحَانْ بَعْدْ شَهْرْ.",
        options=["بعد از یک ماه", "هفتهٔ آینده", "همین فردا"],
        answers=["بعد از یک ماه"],
        explanation="«بَعْدْ شَهْرْ» یعنی بعد از یک ماه؛ «اِمْتِحَانْ» یعنی امتحان.",
    ),
}

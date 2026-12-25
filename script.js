
const $ = id => document.getElementById(id);

// القائمة
$("menuBtn").onclick = () => {
    $("navLinks").classList.toggle("open");
};

document.querySelectorAll("#navLinks a").forEach(link => {
    link.onclick = () => $("navLinks").classList.remove("open");
});

// بيانات تدريب تجريبية
const trainingData = [
    ["اربح جائزة مجانية اضغط هنا", "spam"],
    ["مبروك ربحت هاتف جديد مجانا", "spam"],
    ["احصل على مكافأة وعرض حصري", "spam"],
    ["اضغط لاستلام جائزتك الآن", "spam"],
    ["فرصة ربح المال مجانا", "spam"],
    ["موعد اجتماع المدرسة غدا", "ham"],
    ["تم إرسال الواجب المدرسي", "ham"],
    ["شكرا على مساعدتك في المشروع", "ham"],
    ["موعد المحاضرة يوم الثلاثاء", "ham"],
    ["يرجى مراجعة التقرير النهائي", "ham"]
];

function tokenize(text) {
    return text.toLowerCase()
        .replace(/[إأآا]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/ة/g, "ه")
        .replace(/[^\u0600-\u06FFa-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter(word => word.length > 1);
}

let model = null;

// تدريب نموذج Naive Bayes
function trainModel(data) {
    const counts = {spam: 0, ham: 0};
    const words = {spam: {}, ham: {}};
    const totals = {spam: 0, ham: 0};
    const vocabulary = new Set();

    data.forEach(([text, category]) => {
        counts[category]++;

        tokenize(text).forEach(word => {
            vocabulary.add(word);
            words[category][word] =
                (words[category][word] || 0) + 1;

            totals[category]++;
        });
    });

    return {
        counts,
        words,
        totals,
        vocabulary,
        total: data.length
    };
}

function predictMessage(text) {
    const tokens = tokenize(text);

    if (!tokens.length) return null;

    const scores = {};

    ["spam", "ham"].forEach(category => {
        scores[category] =
            Math.log(model.counts[category] / model.total);

        tokens.forEach(word => {
            const count =
                model.words[category][word] || 0;

            const probability =
                (count + 1) /
                (model.totals[category] +
                 model.vocabulary.size + 1);

            scores[category] += Math.log(probability);
        });
    });

    return scores.spam > scores.ham
        ? "spam"
        : "ham";
}

// زر التدريب
$("trainBtn").onclick = () => {
    model = trainModel(trainingData);

    $("trainStatus").textContent =
        "تم تدريب النموذج بنجاح على " +
        model.total + " رسالة تعليمية.";
};

// اختبار النموذج
$("predictBtn").onclick = () => {
    if (!model) {
        $("prediction").textContent =
            "يجب تدريب النموذج أولا.";
        return;
    }

    const message = $("message").value.trim();

    if (!message) {
        $("prediction").textContent =
            "اكتب رسالة أولا.";
        return;
    }

    const result = predictMessage(message);

    if (!result) return;

    $("prediction").textContent =
        result === "spam"
        ? "التصنيف المتوقع: رسالة مزعجة محتملة."
        : "التصنيف المتوقع: رسالة عادية محتملة.";
};

// البرمجة التقليدية بالقواعد
const spamWords = [
    "اربح",
    "جائزة",
    "مجانا",
    "مكافأة",
    "اضغط",
    "حصري"
];

$("ruleBtn").onclick = () => {
    const text = $("ruleMessage").value.trim();

    if (!text) {
        $("ruleResult").textContent =
            "اكتب رسالة أولا.";
        return;
    }

    const normalized = text.replace(/[إأآا]/g, "ا");

    const found = spamWords.filter(word =>
        normalized.includes(word.replace(/[إأآا]/g, "ا"))
    );

    $("ruleResult").textContent =
        found.length
        ? "وجدت القواعد كلمات مشبوهة: " + found.join("، ")
        : "لم تجد القواعد كلمات مشبوهة.";
};

// الاختبار
const questions = [
    {
        q: "ما المجال الأوسع؟",
        a: ["الذكاء الاصطناعي", "التعلم العميق", "تعلم الآلة"],
        correct: 0
    },
    {
        q: "على ماذا يعتمد تعلم الآلة؟",
        a: ["البيانات", "الألوان", "حجم الشاشة"],
        correct: 0
    },
    {
        q: "ما أساس التعلم العميق؟",
        a: ["الشبكات العصبية", "الجداول", "الروابط"],
        correct: 0
    },
    {
        q: "ما المقصود بالهلوسة؟",
        a: ["معلومات خاطئة تبدو مقنعة", "سرعة الإنترنت", "تحديث النظام"],
        correct: 0
    },
    {
        q: "ما دور المبرمج في تعلم الآلة؟",
        a: ["إعداد البيانات والتدريب", "عدم الاختبار", "حذف البيانات"],
        correct: 0
    }
];

let currentQuestion = 0;
let score = 0;

function showQuestion() {
    const q = questions[currentQuestion];

    $("question").textContent =
        "السؤال " + (currentQuestion + 1) + ": " + q.q;

    $("answers").innerHTML = "";

    q.a.forEach((answer, index) => {
        const button = document.createElement("button");

        button.className = "answer";
        button.textContent = answer;

        button.onclick = () => {
            if (index === q.correct) {
                score++;
                $("feedback").textContent = "إجابة صحيحة!";
            } else {
                $("feedback").textContent =
                    "إجابة غير صحيحة. الإجابة الصحيحة: " +
                    q.a[q.correct];
            }

            document.querySelectorAll(".answer").forEach(btn => {
                btn.disabled = true;
            });

            $("nextQuestion").hidden = false;
        };

        $("answers").appendChild(button);
    });
}

$("startQuiz").onclick = () => {
    currentQuestion = 0;
    score = 0;

    $("startQuiz").hidden = true;
    showQuestion();
};

$("nextQuestion").onclick = () => {
    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
        $("nextQuestion").hidden = true;
        $("feedback").textContent = "";
    } else {
        $("question").textContent =
            "انتهى الاختبار! نتيجتك " +
            score + " من " + questions.length;

        $("answers").innerHTML = "";
        $("nextQuestion").hidden = true;
        $("startQuiz").hidden = false;
        $("startQuiz").textContent = "إعادة الاختبار";
    }
};

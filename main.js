// ==========================================
// الخطوة 2: الكبسلة وحماية البيانات (Classes & Encapsulation)
// ==========================================
class Student {
    // الحقول المخفية (Private Fields)
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        if (!name || name.trim() === "") {
            throw new Error("يرجى إدخال اسم الطالب بشكل صحيح.");
        }
        this.name = name.trim();
        
        // استدعاء دوال الـ Setter لتطبيق شروط الأمان
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    // دالة مساعدة للتحقق من صحة الأرقام
    #validateScore(value, fieldName) {
        if (value === "" || value === null || isNaN(value)) {
            throw new Error(`حقل (${fieldName}) لا يمكن أن يكون فارغاً.`);
        }
        const num = Number(value);
        if (num < 0 || num > 100) {
            throw new Error(`قيمة (${fieldName}) يجب أن تكون محصورة بين 0 و 100.`);
        }
        return num;
    }

    // Setters (حراس الأمان)
    set grade1(value) {
        this.#grade1 = this.#validateScore(value, "درجة المادة الأولى");
    }

    set grade2(value) {
        this.#grade2 = this.#validateScore(value, "درجة المادة الثانية");
    }

    set grade3(value) {
        this.#grade3 = this.#validateScore(value, "درجة المادة الثالثة");
    }

    set attendance(value) {
        this.#attendance = this.#validateScore(value, "نسبة الحضور");
    }

    // Getters لقراءة القيم عند الحاجة
    get grade1() { return this.#grade1; }
    get grade2() { return this.#grade2; }
    get grade3() { return this.#grade3; }
    get attendance() { return this.#attendance; }

    // حساب متوسط درجات الطالب
    getAverage() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}

// ==========================================
// الخطوة 3: التفاعل مع الشاشة واصطياد الأخطاء (DOM & Try/Catch)
// ==========================================

// مصفوفة حفظ الطلاب
const studentsList = [];

// الإمساك بعناصر الشاشة باستخدام getElementById
const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsListBox = document.getElementById("studentsListBox");
const emptyListMsg = document.getElementById("emptyListMsg");
const mercyReportBox = document.getElementById("mercyReportBox");

// حدث الضغط على زر "إضافة طالب"
addStudentBtn.onclick = function () {
    // إخفاء رسالة الخطأ السابقة إن وجدت
    errorBox.classList.add("d-none");
    errorBox.textContent = "";

    try {
        // محاولة إنشاء كائن جديد من الكلاس
        const newStudent = new Student(
            studentNameInput.value,
            grade1Input.value,
            grade2Input.value,
            grade3Input.value,
            attendanceInput.value
        );

        // إضافة الطالب إلى المصفوفة
        studentsList.push(newStudent);

        // إزالة رسالة "لم يتم إضافة أي طلاب بعد" عند إضافة أول طالب
        if (emptyListMsg) {
            emptyListMsg.remove();
        }

        // عرض اسم الطالب ومتوسطه في صندوق القائمة على الشاشة
        const studentElement = document.createElement("div");
        studentElement.className = "list-group-item student-item d-flex justify-content-between align-items-center";
        studentElement.innerHTML = `
            <div>
                <span class="fw-bold text-dark">${newStudent.name}</span>
                <small class="d-block text-muted">الحضور: ${newStudent.attendance}%</small>
            </div>
            <span class="badge bg-primary rounded-pill">المتوسط: ${newStudent.getAverage().toFixed(1)}</span>
        `;
        studentsListBox.appendChild(studentElement);

        // تفريغ حقول الإدخال بعد النجاح
        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";

    } catch (error) {
        // التقاط الخطأ وعرضه في صندوق رسائل الخطأ على الشاشة
        errorBox.textContent = error.message;
        errorBox.classList.remove("d-none");
    }
};

// ==========================================
// الخطوة 4: لجنة الرأفة (Array Methods & Template Literals)
// ==========================================
mercyBtn.onclick = function () {
    // 1. Filter: استخراج الطلاب الذين يقع متوسط درجاتهم بين 40 و 49
    const strugglingStudents = studentsList.filter(student => {
        const avg = student.getAverage();
        return avg >= 40 && avg <= 49;
    });

    // التحقق من وجود طلاب متعثرين لتجنب القسمة على صفر
    if (strugglingStudents.length === 0) {
        mercyReportBox.innerHTML = `
            <div class="alert alert-info mb-0 text-center">
                لا يوجد طلاب متعثرون (متوسط درجاتهم بين 40 و 49) يستحقون درجات الرأفة حالياً.
            </div>
        `;
        return;
    }

    // 2. Map: إضافة 5 درجات رأفة لمتوسط كل طالب تم استخراجه
    const updatedStudents = strugglingStudents.map(student => {
        return {
            name: student.name,
            oldAverage: student.getAverage(),
            newAverage: student.getAverage() + 5
        };
    });

    // 3. Reduce: جمع المتوسطات الجديدة ثم قسمتها على عددهم
    const totalNewAverages = updatedStudents.reduce((sum, student) => sum + student.newAverage, 0);
    const generalAverageAfterMercy = (totalNewAverages / updatedStudents.length).toFixed(2);

    // تجهيز قائمة أسماء الطلاب المتعثرين للعرض
    const namesListHTML = updatedStudents
        .map(s => `<li><strong>${s.name}</strong> (ارتفع المتوسط من ${s.oldAverage.toFixed(1)} إلى ${s.newAverage.toFixed(1)})</li>`)
        .join("");

    // 4. الطباعة على الشاشة باستخدام قوالب النصوص ${}
    mercyReportBox.innerHTML = `
        <div class="p-2">
            <p class="mb-2"><strong>عدد الطلاب المستفيدين من الرأفة:</strong> <span class="badge bg-success">${updatedStudents.length}</span></p>
            <p class="mb-1"><strong>أسماء الطلاب المشمولين:</strong></p>
            <ul class="mb-3 text-secondary">
                ${namesListHTML}
            </ul>
            <div class="alert alert-success mb-0 fw-bold text-center">
                المتوسط العام لدرجاتهم بعد الرأفة: ${generalAverageAfterMercy}
            </div>
        </div>
    `;
};

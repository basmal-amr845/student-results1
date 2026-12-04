
class Student {
    #name;
    #subject1;
    #subject2;
    #subject3;
    #attendance;

    constructor(name, subject1, subject2, subject3, attendance) {
        this.name = name;
        this.subject1 = subject1;
        this.subject2 = subject2;
        this.subject3 = subject3;
        this.attendance = attendance;
    }

    set name(value) {
        if (!value || value.trim() === "") {
            throw new Error("من فضلك أدخل اسم الطالب.");
        }
        this.#name = value.trim();
    }

    get name() {
        return this.#name;
    }

    validateNumber(value, fieldName) {
        if (value === "" || value === null || value === undefined) {
            throw new Error("حقل " + fieldName + " لا يمكن أن يكون فارغاً.");
        }

        const number = Number(value);

        if (!Number.isFinite(number) || number < 0 || number > 100) {
            throw new Error(fieldName + " يجب أن تكون من 0 إلى 100.");
        }

        return number;
    }

    set subject1(value) {
        this.#subject1 = this.validateNumber(value, "المادة الأولى");
    }

    get subject1() {
        return this.#subject1;
    }

    set subject2(value) {
        this.#subject2 = this.validateNumber(value, "المادة الثانية");
    }

    get subject2() {
        return this.#subject2;
    }

    set subject3(value) {
        this.#subject3 = this.validateNumber(value, "المادة الثالثة");
    }

    get subject3() {
        return this.#subject3;
    }

    set attendance(value) {
        this.#attendance = this.validateNumber(value, "نسبة الحضور");
    }

    get attendance() {
        return this.#attendance;
    }

    getAverage() {
        return (this.#subject1 + this.#subject2 + this.#subject3) / 3;
    }
}


// مصفوفة حفظ الطلاب
const studentsList = [];


// الإمساك بعناصر الصفحة
const studentName = document.getElementById("studentName");
const subject1 = document.getElementById("subject1");
const subject2 = document.getElementById("subject2");
const subject3 = document.getElementById("subject3");
const attendance = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorMessage = document.getElementById("errorMessage");
const studentsContainer = document.getElementById("studentsContainer");
const finalReport = document.getElementById("finalReport");


// تحديد حالة الطالب
function getStatus(average) {
    if (average >= 50) return "ناجح";
    if (average >= 40) return "متعثر";
    return "راسب";
}


// تحديث الإحصائيات
function updateStatistics() {
    const total = studentsList.length;

    const passed = studentsList.filter(student =>
        student.getAverage() >= 50
    ).length;

    const totalAverage = studentsList.reduce(
        (sum, student) => sum + student.getAverage(),
        0
    );

    const generalAverage = total > 0
        ? totalAverage / total
        : 0;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("passedStudents").textContent = passed;
    document.getElementById("generalAverage").textContent =
        generalAverage.toFixed(2);
}


// عرض الطلاب على الشاشة
function displayStudents() {
    studentsContainer.innerHTML = "";

    if (studentsList.length === 0) {
        studentsContainer.innerHTML =
            '<p class="empty-message">لم يتم إضافة أي طلاب حتى الآن.</p>';

        updateStatistics();
        return;
    }

    studentsList.forEach(student => {
        const average = student.getAverage();
        const status = getStatus(average);

        const statusClass = average >= 50
            ? "pass"
            : average >= 40
                ? "mercy"
                : "fail";

        const studentDiv = document.createElement("div");
        studentDiv.className = "student-item";

        const info = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = student.name;

        const details = document.createElement("p");
        details.textContent =
            "الدرجات: " +
            student.subject1 + " - " +
            student.subject2 + " - " +
            student.subject3 +
            " | المتوسط: " + average.toFixed(2) +
            " | الحضور: " + student.attendance + "%";

        info.append(name, details);

        const statusText = document.createElement("span");
        statusText.className = "status " + statusClass;
        statusText.textContent = status;

        studentDiv.append(info, statusText);
        studentsContainer.appendChild(studentDiv);
    });

    updateStatistics();
}


// إضافة طالب جديد
addStudentBtn.addEventListener("click", function() {
    errorMessage.textContent = "";
    errorMessage.classList.add("d-none");

    try {
        const student = new Student(
            studentName.value,
            subject1.value,
            subject2.value,
            subject3.value,
            attendance.value
        );

        studentsList.push(student);

        displayStudents();

        studentName.value = "";
        subject1.value = "";
        subject2.value = "";
        subject3.value = "";
        attendance.value = "";

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.classList.remove("d-none");
    }
});


// لجنة الرأفة
mercyBtn.addEventListener("click", function() {

    // Filter: استخراج الطلاب من 40 إلى 49
    const strugglingStudents = studentsList.filter(student => {
        const average = student.getAverage();

        return average >= 40 && average <= 49;
    });


    // Map: إضافة 5 درجات لمتوسط كل طالب متعثر
    const studentsAfterMercy = strugglingStudents.map(student => {
        return {
            name: student.name,
            newAverage: student.getAverage() + 5
        };
    });


    // Reduce: جمع المتوسطات بعد الرأفة
    const totalAfterMercy = studentsAfterMercy.reduce(
        (sum, student) => sum + student.newAverage,
        0
    );


    // منع القسمة على صفر
    const generalAverage = studentsAfterMercy.length > 0
        ? totalAfterMercy / studentsAfterMercy.length
        : 0;


    // أسماء الطلاب
    const studentNames = studentsAfterMercy.length > 0
        ? studentsAfterMercy.map(student =>
            `<li>${student.name} - المتوسط بعد الرأفة: ${student.newAverage.toFixed(2)}</li>`
          ).join("")
        : "<li>لا يوجد طلاب مستحقون للرأفة.</li>";


    // عرض التقرير النهائي
    finalReport.innerHTML = `
        <h3>التقرير النهائي للجنة الرأفة</h3>

        <p>
            عدد الطلاب المتعثرين:
            <strong>${strugglingStudents.length}</strong>
        </p>

        <p><strong>أسماء الطلاب ومتوسطاتهم بعد الرأفة:</strong></p>

        <ul>
            ${studentNames}
        </ul>

        <p>
            المتوسط العام بعد الرأفة:
            <strong>${generalAverage.toFixed(2)}</strong>
        </p>
    `;
});


// عرض البيانات عند فتح الصفحة
displayStudents();

// ========================================
// CLOCK ELEMENTS
// ========================================

const hoursElement =
    document.getElementById("hours");

const minutesElement =
    document.getElementById("minutes");

const dateElement =
    document.getElementById("clockDate");

const clockContainer =
    document.getElementById("clockContainer");


// ========================================
// FORMAT DATE
// ========================================

function formatDate(date) {

    const weekdays = [

        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const months = [

        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
    ];

    const weekday =
        weekdays[date.getDay()];

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    const month =
        months[date.getMonth()];

    const year =
        date.getFullYear();

    return `${weekday}, ${day} ${month} ${year}`;
}

// ========================================
// UPDATE CLOCK
// ========================================

function updateClock() {

    const now = new Date();

    const hours = String(
        now.getHours()
    ).padStart(2, "0");

    const minutes = String(
        now.getMinutes()
    ).padStart(2, "0");

    // Cập nhật giờ
    hoursElement.textContent = hours;

    minutesElement.textContent = minutes;

    // Cập nhật ngày tháng
    dateElement.textContent = formatDate(now);
}

// ========================================
// INITIALIZE CLOCK
// ========================================

// Cập nhật ngay khi mở trang
updateClock();

// Cập nhật mỗi giây
setInterval(updateClock, 1000);
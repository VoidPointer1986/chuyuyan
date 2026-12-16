"use strict";

const menu = document.getElementById("menu");
const nav = document.getElementById("navigation");

function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
    if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        menu.focus();
    }
});

const choices = Array.from(document.querySelectorAll(".choices button"));
const source = document.getElementById("source");
const input = document.getElementById("value");
const output = document.getElementById("output");
const copyLabel = document.getElementById("copy-label");
const examples = [
    {
        file: "你好世界.程序", label: "问候语", value: "你好世界",
        hint: "改一改问候语，看看命令窗口会显示什么。",
        lines: value => ['命令窗口.输出一行("' + value + '")'],
        result: value => value
    },
    {
        file: "判断奇偶.程序", label: "输入整数（0 到 9999）", value: "7", max: 9999,
        hint: "换一个数字试试。除以 2 的余数等于 0 时，程序输出「偶数」，否则输出「奇数」。",
        lines: value => [
            "变量 整数 数字 = " + value,
            "如果 数字 % 2 等于 0",
            '    命令窗口.输出一行("偶数")',
            "否则",
            '    命令窗口.输出一行("奇数")',
            "结束"
        ],
        result: value => Number(value) % 2 === 0 ? "偶数" : "奇数"
    },
    {
        file: "循环求和.程序", label: "加到几（1 到 1000）", value: "10", min: 1, max: 1000,
        hint: "从 1 开始，每次把当前数字加到总和里。试试把终点换成 100，看结果会是多少。",
        lines: value => [
            "变量 整数 总和 = 0",
            "循环 步进 整数 数字 从 1 到 " + value,
            "    总和 = 总和 + 数字",
            "结束",
            "命令窗口.输出一行(总和)"
        ],
        result: value => {
            let sum = 0;
            for (let n = 1; n <= Number(value); n++) sum += n;
            return String(sum);
        }
    }
];

let current = examples[0];
let copyTimer;
let plainText = "";

// 只演示三个固定示例。用户输入作为文本显示，不执行任意代码。
function drawSource(lines) {
    plainText = lines.join("\n");
    source.replaceChildren();
    const tokens = /("[^"]*"|\d+|变量|整数|如果|等于|否则|结束|循环|步进|从|到)/g;
    for (const line of lines) {
        const row = document.createElement("code");
        const parts = line.split(tokens);
        parts.forEach((part, index) => {
            if (index % 2 === 0) {
                row.append(part);
            } else {
                const mark = document.createElement(/^["\d]/.test(part) ? "b" : "em");
                mark.textContent = part;
                row.append(mark);
            }
        });
        source.append(row);
    }
    copyLabel.textContent = "复制代码";
}

function update(run) {
    const text = input.value;
    let warning = "";
    if (current.max) {
        const n = Number(text);
        if (!/^\d{1,4}$/.test(text) || n < (current.min || 0) || n > current.max) {
            warning = "请输入 " + (current.min || 0) + " 到 " + current.max + " 之间的整数";
        }
    } else if (!text.trim() || /["<>]/.test(text)) {
        warning = "请输入问候语，避开半角双引号和尖括号";
    }
    input.setCustomValidity(warning);
    output.classList.remove("changed");
    if (warning) {
        output.textContent = warning;
        return;
    }
    current.value = current.max ? String(Number(text)) : text;
    drawSource(current.lines(current.value));
    output.textContent = run ? current.result(current.value) : "点击「运行示例」查看结果";
    if (run) output.classList.add("changed");
}

function choose(index) {
    current = examples[index];
    choices.forEach((item, i) => item.setAttribute("aria-pressed", String(i === index)));
    document.getElementById("hint").textContent = current.hint;
    document.getElementById("filename").textContent = current.file;
    document.getElementById("prompt").textContent = current.label;
    input.inputMode = current.max ? "numeric" : "text";
    input.maxLength = current.max ? 4 : 24;
    input.value = current.value;
    update(true);
}
choices.forEach((button, i) => button.addEventListener("click", () => choose(i)));
input.addEventListener("input", () => update(false));
document.getElementById("controls").addEventListener("submit", event => {
    event.preventDefault();
    update(true);
});
document.getElementById("copy").addEventListener("click", async () => {
    clearTimeout(copyTimer);
    try {
        await navigator.clipboard.writeText(plainText);
        copyLabel.textContent = "已复制";
    } catch {
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        copyLabel.textContent = "已选中，请手动复制";
    }
    copyTimer = setTimeout(() => { copyLabel.textContent = "复制代码"; }, 2400);
});
choose(0);

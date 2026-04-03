import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, RotateCcw, CheckCircle2, XCircle, BookOpen, Filter, Brain, Trophy, CircleHelp, Gauge, Target, ListChecks } from "lucide-react";

const QUESTION_BANK = [
  {
    id: 1,
    type: "single",
    category: "C语言",
    difficulty: "基础",
    question: "volatile 关键字最核心的作用是什么？",
    options: [
      "让变量变成线程安全",
      "告诉编译器该变量可能被外部异步修改，禁止过度优化",
      "让变量一定存储在寄存器中",
      "让变量自动初始化为 0"
    ],
    answer: 1,
    explanation: "volatile 不能保证原子性和线程安全，它的核心作用是提醒编译器：该变量的值可能在程序控制流之外发生变化，例如被中断、硬件寄存器或其他任务修改。"
  },
  {
    id: 2,
    type: "boolean",
    category: "C语言",
    difficulty: "基础",
    question: "static 修饰局部变量后，该变量的生命周期会延长到整个程序运行期间。",
    answer: true,
    explanation: "正确。static 局部变量作用域仍在函数内，但生命周期变为整个程序运行期间。"
  },
  {
    id: 3,
    type: "fill",
    category: "C语言",
    difficulty: "基础",
    question: "请填空：在 C 语言中，防止头文件被重复包含的常用预处理指令写法是 #ifndef / #define / ____。",
    answerText: "#endif",
    explanation: "典型头文件保护结构是 #ifndef XXX_H / #define XXX_H / ... / #endif。"
  },
  {
    id: 4,
    type: "single",
    category: "C语言",
    difficulty: "基础",
    question: "以下哪一项最容易导致栈溢出？",
    options: [
      "使用 const 修饰变量",
      "定义较大的局部数组或发生深层递归",
      "使用 switch 语句",
      "使用 uint8_t 代替 int"
    ],
    answer: 1,
    explanation: "深递归和大体积局部变量都占用栈空间，最容易引起栈溢出。"
  },
  {
    id: 5,
    type: "single",
    category: "单片机基础",
    difficulty: "基础",
    question: "在嵌入式开发中，GPIO 输入按键抖动最常见的软件处理方法是？",
    options: ["延时或定时器去抖", "提高主频", "关闭中断", "增加堆内存"],
    answer: 0,
    explanation: "按键抖动通常用延时去抖、定时器采样或状态机方式处理。"
  },
  {
    id: 6,
    type: "single",
    category: "单片机基础",
    difficulty: "基础",
    question: "UART、SPI、I2C 中，哪一种通常是异步串口通信？",
    options: ["UART", "SPI", "I2C", "三者都是异步"],
    answer: 0,
    explanation: "UART 通常是异步通信；SPI 和 I2C 都依赖时钟信号。"
  },
  {
    id: 7,
    type: "boolean",
    category: "单片机基础",
    difficulty: "基础",
    question: "中断服务函数里通常不建议写大量耗时逻辑。",
    answer: true,
    explanation: "正确。中断应尽量短小，耗时逻辑应交给任务或主循环处理，以避免影响实时性。"
  },
  {
    id: 8,
    type: "fill",
    category: "单片机基础",
    difficulty: "基础",
    question: "定时器常用于周期任务、PWM 以及 ____ 测量。",
    answerText: "输入捕获",
    explanation: "定时器常见用途包括周期中断、PWM 输出、输入捕获、编码器接口等。"
  },
  {
    id: 9,
    type: "single",
    category: "FreeRTOS",
    difficulty: "基础",
    question: "FreeRTOS 中，任务间传递数据最常用的机制之一是？",
    options: ["队列", "Bootloader", "链接脚本", "设备树"],
    answer: 0,
    explanation: "队列常用于任务间传递消息和数据。"
  },
  {
    id: 10,
    type: "single",
    category: "FreeRTOS",
    difficulty: "基础",
    question: "信号量更适合用来解决哪类问题？",
    options: ["大块数据搬运", "资源同步与互斥", "Flash 分区", "编译优化"],
    answer: 1,
    explanation: "信号量常用于同步和资源互斥。大块数据搬运通常更适合队列、DMA 或共享缓冲区。"
  },
  {
    id: 11,
    type: "boolean",
    category: "FreeRTOS",
    difficulty: "进阶",
    question: "优先级反转是指高优先级任务等待低优先级任务持有的资源，而中优先级任务不断抢占 CPU。",
    answer: true,
    explanation: "正确。这是典型的优先级反转场景，常见解决办法包括优先级继承。"
  },
  {
    id: 12,
    type: "fill",
    category: "FreeRTOS",
    difficulty: "进阶",
    question: "在实时系统中，把耗时逻辑从中断里移到任务里处理，常用的设计思想叫“____ + 后台任务处理”。",
    answerText: "前台中断",
    explanation: "常见思路是前台中断只做快速采样/通知，后台任务完成复杂业务处理。"
  },
  {
    id: 13,
    type: "single",
    category: "CAN总线",
    difficulty: "基础",
    question: "CAN 总线仲裁时，优先级更高的是？",
    options: ["ID 数值更大的报文", "ID 数值更小的报文", "数据字节更多的报文", "发送时间更晚的报文"],
    answer: 1,
    explanation: "在标准 CAN 中，ID 越小，优先级通常越高。"
  },
  {
    id: 14,
    type: "single",
    category: "CAN总线",
    difficulty: "基础",
    question: "以下哪一项最符合 CAN 在控制器通信中的优势？",
    options: ["成本高但带宽极大", "多主通信、抗干扰较强、适合实时控制", "只能点对点通信", "只能传输模拟信号"],
    answer: 1,
    explanation: "CAN 适合多节点、可靠、抗干扰和实时性要求较强的控制场景。"
  },
  {
    id: 15,
    type: "boolean",
    category: "CAN总线",
    difficulty: "基础",
    question: "CAN 节点掉线后，常可通过心跳报文超时机制发现异常。",
    answer: true,
    explanation: "正确。心跳报文、周期报文超时、在线状态监控是常见掉线检测方式。"
  },
  {
    id: 16,
    type: "fill",
    category: "CAN总线",
    difficulty: "进阶",
    question: "在整车控制中，若某节点周期报文超过设定时间未收到，可判定该节点发生 ____ 异常。",
    answerText: "超时",
    explanation: "报文超时是车载通信监控中的常见异常判断方式。"
  },
  {
    id: 17,
    type: "single",
    category: "Bootloader/升级",
    difficulty: "进阶",
    question: "Bootloader 最核心的职责之一是？",
    options: ["渲染界面", "管理升级、校验镜像并跳转到应用程序", "优化数据库", "压缩图片"],
    answer: 1,
    explanation: "Bootloader 常负责升级、镜像校验、版本管理、应用跳转等。"
  },
  {
    id: 18,
    type: "boolean",
    category: "Bootloader/升级",
    difficulty: "进阶",
    question: "固件升级时做 CRC 或校验和检查，是为了验证镜像完整性。",
    answer: true,
    explanation: "正确。CRC 等校验机制用于确保镜像传输或存储过程中没有损坏。"
  },
  {
    id: 19,
    type: "fill",
    category: "Bootloader/升级",
    difficulty: "进阶",
    question: "固件升级通常会把程序分为 Bootloader 区和 ____ 区。",
    answerText: "应用程序",
    explanation: "典型设计是 Bootloader 区与 Application 区分离。"
  },
  {
    id: 20,
    type: "single",
    category: "诊断/故障",
    difficulty: "进阶",
    question: "以下哪一项最符合 DTC 的含义？",
    options: ["数据传输计数", "故障诊断码", "定时器配置", "驱动测试类"],
    answer: 1,
    explanation: "DTC 即 Diagnostic Trouble Code，故障诊断码。"
  },
  {
    id: 21,
    type: "single",
    category: "诊断/故障",
    difficulty: "进阶",
    question: "面试官问你“现场灯具偶发不亮怎么排查”，第一步更合理的是？",
    options: [
      "直接重写整个驱动",
      "先复现问题并区分输入、输出、通信和供电链路",
      "立刻更换 MCU",
      "先改简历"
    ],
    answer: 1,
    explanation: "工程问题排查首先要复现和缩小范围，先分离软硬件边界，再定位根因。"
  },
  {
    id: 22,
    type: "boolean",
    category: "诊断/故障",
    difficulty: "进阶",
    question: "现场问题定位时，日志、波形和输入输出状态比主观猜测更重要。",
    answer: true,
    explanation: "正确。工程定位强调证据链，而不是拍脑袋判断。"
  },
  {
    id: 23,
    type: "fill",
    category: "诊断/故障",
    difficulty: "进阶",
    question: "排查偶发性通信故障时，常见思路是：复现问题 → 抓日志/波形 → 缩小范围 → 定位 ____。",
    answerText: "根因",
    explanation: "真正有说服力的排查闭环一定会落到根因分析。"
  },
  {
    id: 24,
    type: "single",
    category: "控制器开发",
    difficulty: "基础",
    question: "状态机设计最适合解决哪类问题？",
    options: ["代码压缩", "模式切换与复杂逻辑分支管理", "加快编译速度", "增加存储空间"],
    answer: 1,
    explanation: "状态机非常适合待机、运行、故障、升级等模式切换场景。"
  },
  {
    id: 25,
    type: "boolean",
    category: "控制器开发",
    difficulty: "基础",
    question: "把驱动层、服务层、应用层做模块化拆分，有助于后期维护和联调。",
    answer: true,
    explanation: "正确。模块化设计能降低耦合，提高可维护性和复用性。"
  },
  {
    id: 26,
    type: "fill",
    category: "控制器开发",
    difficulty: "基础",
    question: "控制器软件中常把系统划分为驱动层、服务层和 ____ 层。",
    answerText: "应用",
    explanation: "这是较常见的软件分层思路。"
  },
  {
    id: 27,
    type: "single",
    category: "整车电器/两轮车",
    difficulty: "基础",
    question: "下面哪一项更接近两轮/整车电器岗位的真实工作？",
    options: [
      "只写算法，从不联调",
      "做控制器开发、整车电器联调、问题整改与验证",
      "只做网页前端",
      "只负责买元器件"
    ],
    answer: 1,
    explanation: "两轮/整车电器类岗位通常既可能涉及代码，也会涉及联调、验证和问题闭环。"
  },
  {
    id: 28,
    type: "single",
    category: "整车电器/两轮车",
    difficulty: "进阶",
    question: "如果执行器动作延迟，以下哪种排查顺序更合理？",
    options: [
      "直接判断是硬件坏了",
      "查看输入触发、任务调度、通信链路、驱动输出与供电状态",
      "先把 CAN 波特率改掉",
      "先删除日志"
    ],
    answer: 1,
    explanation: "这是从系统链路视角出发的排查方法，更接近真实工程流程。"
  },
  {
    id: 29,
    type: "boolean",
    category: "整车电器/两轮车",
    difficulty: "基础",
    question: "如果你想投两轮车电控岗位，项目描述最好尽量贴近控制器、电器系统和通信联调场景。",
    answer: true,
    explanation: "正确。岗位更关心你是否能迁移到控制器和整车电器语境中。"
  },
  {
    id: 30,
    type: "fill",
    category: "整车电器/两轮车",
    difficulty: "基础",
    question: "在两轮车电控/整车电器岗位中，除了写代码，经常还要参与样车 ____、测试和问题闭环。",
    answerText: "联调",
    explanation: "联调是很常见的工作内容。"
  },
  {
    id: 31,
    type: "single",
    category: "面试表达",
    difficulty: "基础",
    question: "当面试官问“为什么想投两轮车/电器方向”，更合适的回答是？",
    options: [
      "因为听起来很酷",
      "因为不想写代码太累的岗位",
      "因为希望把嵌入式开发能力和整车控制场景结合，做更贴近产品落地的研发",
      "因为这里离家近"
    ],
    answer: 2,
    explanation: "回答应体现方向匹配、长期成长意愿和场景认知。"
  },
  {
    id: 32,
    type: "boolean",
    category: "面试表达",
    difficulty: "基础",
    question: "面试时只强调“我学习能力强”，不如结合项目讲清楚你做过什么、怎么排查问题。",
    answer: true,
    explanation: "正确。项目事实和问题闭环能力比空泛表态更有说服力。"
  },
  {
    id: 33,
    type: "fill",
    category: "面试表达",
    difficulty: "基础",
    question: "一个比较完整的项目回答结构通常是：背景 → 职责 → 技术方案 → 难点 → 排查过程 → ____。",
    answerText: "结果",
    explanation: "项目表达最好讲到最终结果和收获。"
  },
  {
    id: 34,
    type: "single",
    category: "Linux/BSP",
    difficulty: "进阶",
    question: "下面哪一项更贴近 BSP 的工作内容？",
    options: ["网页切图", "底层板级支持、启动、驱动适配和系统裁剪", "写销售文案", "财务报销"],
    answer: 1,
    explanation: "BSP 通常与板级支持包、底层驱动、启动流程、系统适配相关。"
  },
  {
    id: 35,
    type: "boolean",
    category: "Linux/BSP",
    difficulty: "进阶",
    question: "设备树常用于描述硬件资源，帮助内核识别板级外设。",
    answer: true,
    explanation: "正确。设备树是嵌入式 Linux 中常见的硬件描述方式。"
  },
  {
    id: 36,
    type: "fill",
    category: "Linux/BSP",
    difficulty: "进阶",
    question: "嵌入式 Linux 启动流程中，经常会提到 BootROM、Bootloader、内核和 ____ 系统。",
    answerText: "根文件",
    explanation: "通常说法是根文件系统，常简称 rootfs。"
  },
  {
    id: 37,
    type: "single",
    category: "调试定位",
    difficulty: "进阶",
    question: "面对“偶发性 bug”，最不推荐的做法是？",
    options: [
      "先增加关键信息日志",
      "建立复现条件",
      "记录修改前后差异",
      "还没复现就同时改动很多地方"
    ],
    answer: 3,
    explanation: "大面积同时改动会破坏问题定位的可追溯性。"
  },
  {
    id: 38,
    type: "boolean",
    category: "调试定位",
    difficulty: "基础",
    question: "工程调试中，示波器和逻辑分析仪都是很有价值的工具。",
    answer: true,
    explanation: "正确。它们常用于观察波形、时序和总线通信。"
  },
  {
    id: 39,
    type: "fill",
    category: "调试定位",
    difficulty: "基础",
    question: "为了避免“改完不知道哪里生效了”，代码修改后应及时写好提交记录并使用 ____ 管理。",
    answerText: "Git",
    explanation: "版本管理能帮助追溯问题、管理分支和回滚。"
  },
  {
    id: 40,
    type: "single",
    category: "综合场景题",
    difficulty: "进阶",
    question: "如果面试官问“你能接受联调、试验、问题整改吗？”，较合适的表达是？",
    options: [
      "我只想写代码，不想碰现场问题",
      "可以接受，因为控制器和整车电器岗位本来就需要从开发走到联调和问题闭环",
      "我没兴趣做跨部门协作",
      "这应该都交给测试"
    ],
    answer: 1,
    explanation: "这类岗位非常看重问题闭环意识和跨部门协作能力。"
  },
  {
    id: 41,
    type: "single",
    category: "综合场景题",
    difficulty: "进阶",
    question: "如果一个控制器功能“代码逻辑看起来没问题，但现场表现异常”，优先应该做什么？",
    options: [
      "认为测试搞错了",
      "从输入、通信、任务调度、输出驱动、供电和硬件状态建立完整链路检查",
      "直接把代码全部推翻重写",
      "先跳过这个问题"
    ],
    answer: 1,
    explanation: "从系统链路排查是更成熟的工程思路。"
  },
  {
    id: 42,
    type: "boolean",
    category: "综合场景题",
    difficulty: "进阶",
    question: "面对跨部门问题，清晰描述现象、复现条件、日志证据和临时措施，比只说“这个有 bug”更有效。",
    answer: true,
    explanation: "正确。这种表达方式更利于协作和推动问题关闭。"
  },
  {
    id: 43,
    type: "fill",
    category: "综合场景题",
    difficulty: "进阶",
    question: "在工程沟通里，一个好问题单通常至少要包括现象、复现条件、日志/波形证据和 ____ 建议。",
    answerText: "定位",
    explanation: "哪怕还没完全锁定根因，也最好给出初步定位思路。"
  },
  {
    id: 44,
    type: "single",
    category: "求职策略",
    difficulty: "基础",
    question: "投递两轮/汽车电子方向岗位时，简历项目名更推荐哪种写法？",
    options: [
      "多功能开发板实验",
      "基于 STM32 的两轮车身控制节点开发",
      "课程作业 1",
      "单片机大作业"
    ],
    answer: 1,
    explanation: "项目命名最好贴近控制器、电器系统和真实应用场景。"
  },
  {
    id: 45,
    type: "boolean",
    category: "求职策略",
    difficulty: "基础",
    question: "针对岗位定制简历，比把所有学过的内容一股脑全堆上去更有效。",
    answer: true,
    explanation: "正确。岗位定制能显著提升相关性和通过率。"
  },
  {
    id: 46,
    type: "fill",
    category: "求职策略",
    difficulty: "基础",
    question: "如果目标岗位偏整车电器/控制器，简历关键词除了 STM32、FreeRTOS、CAN，还可以写控制器软件、状态机和 ____ 处理。",
    answerText: "故障",
    explanation: "故障处理、联调、诊断意识都很贴岗位。"
  },
  {
    id: 47,
    type: "single",
    category: "综合场景题",
    difficulty: "进阶",
    question: "当面试官让你介绍一个最有代表性的项目时，更好的策略是？",
    options: [
      "把所有项目都快速念一遍",
      "选一个最贴岗位的项目，重点讲职责、难点、排查过程和结果",
      "只说项目名称不展开",
      "把学校课程全部介绍一遍"
    ],
    answer: 1,
    explanation: "少而精，比广而浅更容易打动面试官。"
  },
  {
    id: 48,
    type: "boolean",
    category: "面试表达",
    difficulty: "进阶",
    question: "回答“为什么录用你”时，只说“我热爱机车”通常不够，需要补充技术匹配和岗位理解。",
    answer: true,
    explanation: "正确。兴趣是加分项，但岗位匹配度和可培养性更关键。"
  }
];

const TYPE_LABEL = {
  single: "选择题",
  boolean: "判断题",
  fill: "填空题"
};

const STORAGE_KEYS = {
  stats: "zxmoto_interview_stats_v1",
  wrong: "zxmoto_interview_wrong_v1",
  favorites: "zxmoto_interview_favorites_v1",
  progress: "zxmoto_interview_progress_v1"
};

function normalizeText(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[，。、“”‘’：；！!？?（）()]/g, "");
}

function getQuestionTypeColor(type) {
  if (type === "single") return "bg-blue-100 text-blue-700";
  if (type === "boolean") return "bg-emerald-100 text-emerald-700";
  return "bg-amber-100 text-amber-700";
}

function getDifficultyColor(level) {
  if (level === "基础") return "bg-slate-100 text-slate-700";
  return "bg-purple-100 text-purple-700";
}

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function StatCard({ icon: Icon, title, value, hint }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm text-slate-500">{title}</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
          <div className="mt-1 text-xs text-slate-500">{hint}</div>
        </div>
        <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

export default function InterviewPracticeSite() {
  const categories = useMemo(() => ["全部", ...Array.from(new Set(QUESTION_BANK.map((q) => q.category)))], []);

  const [tab, setTab] = useState("practice");
  const [category, setCategory] = useState("全部");
  const [typeFilter, setTypeFilter] = useState("全部");
  const [difficulty, setDifficulty] = useState("全部");
  const [search, setSearch] = useState("");
  const [questionOrder, setQuestionOrder] = useState(QUESTION_BANK.map((q) => q.id));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [boolAnswer, setBoolAnswer] = useState(null);
  const [fillAnswer, setFillAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [stats, setStats] = useState({ totalAnswered: 0, correct: 0 });
  const [wrongSet, setWrongSet] = useState([]);
  const [favoriteSet, setFavoriteSet] = useState([]);

  useEffect(() => {
    try {
      const savedStats = localStorage.getItem(STORAGE_KEYS.stats);
      const savedWrong = localStorage.getItem(STORAGE_KEYS.wrong);
      const savedFav = localStorage.getItem(STORAGE_KEYS.favorites);
      const savedProgress = localStorage.getItem(STORAGE_KEYS.progress);
      if (savedStats) setStats(JSON.parse(savedStats));
      if (savedWrong) setWrongSet(JSON.parse(savedWrong));
      if (savedFav) setFavoriteSet(JSON.parse(savedFav));
      if (savedProgress) {
        const parsed = JSON.parse(savedProgress);
        if (Array.isArray(parsed.order)) setQuestionOrder(parsed.order);
        if (typeof parsed.index === "number") setCurrentIndex(parsed.index);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wrong, JSON.stringify(wrongSet));
  }, [wrongSet]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteSet));
  }, [favoriteSet]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.progress,
      JSON.stringify({ order: questionOrder, index: currentIndex })
    );
  }, [questionOrder, currentIndex]);

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      const categoryOk = category === "全部" || q.category === category;
      const typeOk = typeFilter === "全部" || TYPE_LABEL[q.type] === typeFilter;
      const difficultyOk = difficulty === "全部" || q.difficulty === difficulty;
      const searchOk =
        !search.trim() ||
        q.question.includes(search.trim()) ||
        q.category.includes(search.trim()) ||
        q.explanation.includes(search.trim());
      return categoryOk && typeOk && difficultyOk && searchOk;
    });
  }, [category, typeFilter, difficulty, search]);

  useEffect(() => {
    const newIds = filteredQuestions.map((q) => q.id);
    setQuestionOrder(newIds);
    setCurrentIndex(0);
    setSelected(null);
    setBoolAnswer(null);
    setFillAnswer("");
    setSubmitted(false);
    setResult(null);
  }, [category, typeFilter, difficulty, search]);

  const currentQuestion = useMemo(() => {
    const id = questionOrder[currentIndex];
    return QUESTION_BANK.find((q) => q.id === id) || null;
  }, [questionOrder, currentIndex]);

  const accuracy = stats.totalAnswered ? Math.round((stats.correct / stats.totalAnswered) * 100) : 0;

  function resetInputState() {
    setSelected(null);
    setBoolAnswer(null);
    setFillAnswer("");
    setSubmitted(false);
    setResult(null);
  }

  function submitAnswer() {
    if (!currentQuestion) return;

    let isCorrect = false;

    if (currentQuestion.type === "single") {
      if (selected === null) return;
      isCorrect = selected === currentQuestion.answer;
    } else if (currentQuestion.type === "boolean") {
      if (boolAnswer === null) return;
      isCorrect = boolAnswer === currentQuestion.answer;
    } else {
      if (!fillAnswer.trim()) return;
      isCorrect = normalizeText(fillAnswer) === normalizeText(currentQuestion.answerText);
    }

    setSubmitted(true);
    setResult(isCorrect);
    setStats((prev) => ({
      totalAnswered: prev.totalAnswered + 1,
      correct: prev.correct + (isCorrect ? 1 : 0)
    }));

    if (!isCorrect) {
      setWrongSet((prev) => Array.from(new Set([currentQuestion.id, ...prev])));
    }
  }

  function nextQuestion() {
    if (!questionOrder.length) return;
    const nextIndex = currentIndex < questionOrder.length - 1 ? currentIndex + 1 : 0;
    setCurrentIndex(nextIndex);
    resetInputState();
  }

  function prevQuestion() {
    if (!questionOrder.length) return;
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : questionOrder.length - 1;
    setCurrentIndex(prevIndex);
    resetInputState();
  }

  function shuffleQuestions() {
    setQuestionOrder(shuffle(filteredQuestions.map((q) => q.id)));
    setCurrentIndex(0);
    resetInputState();
  }

  function restartProgress() {
    setQuestionOrder(filteredQuestions.map((q) => q.id));
    setCurrentIndex(0);
    resetInputState();
  }

  function toggleFavorite(id) {
    setFavoriteSet((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
  }

  function clearWrongBook() {
    setWrongSet([]);
  }

  const wrongQuestions = QUESTION_BANK.filter((q) => wrongSet.includes(q.id));
  const favoriteQuestions = QUESTION_BANK.filter((q) => favoriteSet.includes(q.id));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                <Brain className="h-4 w-4" />
                张雪机车 / 两轮电控面试练习站
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">嵌入式 / 控制器 / 整车电器刷题网站</h1>
              <p className="mt-3 max-w-3xl text-slate-600">
                适合练习两轮车电控、整车电器、嵌入式软件、控制器开发类岗位。支持选择题、判断题、填空题；答题后即时判断对错，并给出标准答案与解析，还自带错题本和收藏题库。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setTab("practice")}
                className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${tab === "practice" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                刷题模式
              </button>
              <button
                onClick={() => setTab("bank")}
                className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${tab === "bank" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                题库总览
              </button>
              <button
                onClick={() => setTab("wrong")}
                className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${tab === "wrong" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                错题本
              </button>
            </div>
          </div>
        </motion.div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={BookOpen} title="题库总量" value={QUESTION_BANK.length} hint="可长期反复刷" />
          <StatCard icon={Trophy} title="累计正确率" value={`${accuracy}%`} hint={`${stats.correct} / ${stats.totalAnswered} 已答对`} />
          <StatCard icon={ListChecks} title="错题数量" value={wrongQuestions.length} hint="建议反复回看解析" />
          <StatCard icon={Target} title="收藏题" value={favoriteQuestions.length} hint="适合面前速记" />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Filter className="h-5 w-5" />
              筛选与复习设置
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">搜索题目</label>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 px-3 py-2">
                  <Search className="h-4 w-4 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="搜关键词，如 CAN、Bootloader、联调"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">分类</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">题型</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                >
                  {["全部", "选择题", "判断题", "填空题"].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">难度</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                >
                  {["全部", "基础", "进阶"].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                当前筛选后共有 <span className="font-semibold text-slate-900">{filteredQuestions.length}</span> 题。
              </div>

              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                <button
                  onClick={shuffleQuestions}
                  className="rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
                >
                  随机打乱题序
                </button>
                <button
                  onClick={restartProgress}
                  className="rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  重新开始当前筛选
                </button>
                <button
                  onClick={clearWrongBook}
                  className="rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                >
                  清空错题本
                </button>
              </div>
            </div>
          </div>

          <div>
            {tab === "practice" && currentQuestion && (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${getQuestionTypeColor(currentQuestion.type)}`}>
                      {TYPE_LABEL[currentQuestion.type]}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {currentQuestion.category}
                    </span>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
                      {currentQuestion.difficulty}
                    </span>
                  </div>
                  <button
                    onClick={() => toggleFavorite(currentQuestion.id)}
                    className={`rounded-2xl px-3 py-2 text-sm font-medium transition ${favoriteSet.includes(currentQuestion.id) ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                  >
                    {favoriteSet.includes(currentQuestion.id) ? "已收藏" : "收藏此题"}
                  </button>
                </div>

                <div className="mt-5">
                  <div className="mb-3 text-sm text-slate-500">
                    第 {questionOrder.length === 0 ? 0 : currentIndex + 1} / {questionOrder.length} 题
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-900 transition-all"
                      style={{ width: `${questionOrder.length ? ((currentIndex + 1) / questionOrder.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div className="mt-6 rounded-3xl bg-slate-50 p-5">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-2xl bg-white p-2 text-slate-700 shadow-sm">
                      <CircleHelp className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-lg font-semibold leading-8">{currentQuestion.question}</div>
                    </div>
                  </div>

                  <div className="mt-5">
                    {currentQuestion.type === "single" && (
                      <div className="space-y-3">
                        {currentQuestion.options.map((option, idx) => {
                          const active = selected === idx;
                          return (
                            <button
                              key={option}
                              onClick={() => !submitted && setSelected(idx)}
                              className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition ${active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"}`}
                            >
                              <span className="font-semibold">{String.fromCharCode(65 + idx)}.</span> {option}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {currentQuestion.type === "boolean" && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {[
                          { label: "正确", value: true },
                          { label: "错误", value: false }
                        ].map((item) => {
                          const active = boolAnswer === item.value;
                          return (
                            <button
                              key={item.label}
                              onClick={() => !submitted && setBoolAnswer(item.value)}
                              className={`rounded-2xl border px-4 py-4 text-sm font-medium transition ${active ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"}`}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {currentQuestion.type === "fill" && (
                      <div>
                        <input
                          value={fillAnswer}
                          disabled={submitted}
                          onChange={(e) => setFillAnswer(e.target.value)}
                          placeholder="请输入你的答案"
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                        />
                        <div className="mt-2 text-xs text-slate-500">填空题会做简单规范化处理，如忽略多余空格和常见中文标点。</div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  {!submitted ? (
                    <button
                      onClick={submitAnswer}
                      className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
                    >
                      提交答案
                    </button>
                  ) : (
                    <button
                      onClick={nextQuestion}
                      className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
                    >
                      下一题
                    </button>
                  )}
                  <button
                    onClick={prevQuestion}
                    className="rounded-2xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    上一题
                  </button>
                  <button
                    onClick={resetInputState}
                    className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    <RotateCcw className="h-4 w-4" />
                    重做本题
                  </button>
                </div>

                {submitted && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mt-5 rounded-[24px] border p-5 ${result ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`rounded-2xl p-2 ${result ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                        {result ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                      </div>
                      <div className="flex-1">
                        <div className={`text-lg font-semibold ${result ? "text-emerald-700" : "text-rose-700"}`}>
                          {result ? "回答正确" : "回答不对"}
                        </div>
                        <div className="mt-2 text-sm text-slate-700">
                          <span className="font-semibold">标准答案：</span>
                          {currentQuestion.type === "single" && ` ${String.fromCharCode(65 + currentQuestion.answer)}. ${currentQuestion.options[currentQuestion.answer]}`}
                          {currentQuestion.type === "boolean" && ` ${currentQuestion.answer ? "正确" : "错误"}`}
                          {currentQuestion.type === "fill" && ` ${currentQuestion.answerText}`}
                        </div>
                        <div className="mt-3 rounded-2xl bg-white/80 p-4 text-sm leading-7 text-slate-700">
                          <span className="font-semibold text-slate-900">解析：</span> {currentQuestion.explanation}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {tab === "practice" && !currentQuestion && (
              <div className="rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div className="mt-4 text-lg font-semibold">当前筛选下没有题目</div>
                <div className="mt-2 text-sm text-slate-500">你可以切换分类、清空搜索词，或者重新选择题型与难度。</div>
              </div>
            )}

            {tab === "bank" && (
              <div className="space-y-4">
                {filteredQuestions.length === 0 && (
                  <div className="rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm text-slate-500">
                    没找到匹配的题目。
                  </div>
                )}
                {filteredQuestions.map((q) => (
                  <div key={q.id} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${getQuestionTypeColor(q.type)}`}>
                        {TYPE_LABEL[q.type]}
                      </span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{q.category}</span>
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${getDifficultyColor(q.difficulty)}`}>{q.difficulty}</span>
                    </div>
                    <div className="mt-4 text-base font-semibold leading-7">{q.question}</div>
                    {q.type === "single" && (
                      <div className="mt-3 grid gap-2">
                        {q.options.map((option, idx) => (
                          <div key={option} className={`rounded-2xl px-4 py-3 text-sm ${idx === q.answer ? "bg-emerald-50 text-emerald-700" : "bg-slate-50 text-slate-700"}`}>
                            <span className="font-semibold">{String.fromCharCode(65 + idx)}.</span> {option}
                          </div>
                        ))}
                      </div>
                    )}
                    {q.type === "boolean" && (
                      <div className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        标准答案：{q.answer ? "正确" : "错误"}
                      </div>
                    )}
                    {q.type === "fill" && (
                      <div className="mt-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                        标准答案：{q.answerText}
                      </div>
                    )}
                    <div className="mt-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-700">
                      <span className="font-semibold text-slate-900">解析：</span> {q.explanation}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "wrong" && (
              <div className="space-y-4">
                {wrongQuestions.length === 0 ? (
                  <div className="rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                      <Gauge className="h-6 w-6" />
                    </div>
                    <div className="mt-4 text-lg font-semibold">错题本还是空的</div>
                    <div className="mt-2 text-sm text-slate-500">这说明你还没答错，或者已经清空错题本了。继续刷题吧。</div>
                  </div>
                ) : (
                  wrongQuestions.map((q) => (
                    <div key={q.id} className="rounded-[24px] border border-rose-200 bg-white p-5 shadow-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${getQuestionTypeColor(q.type)}`}>
                          {TYPE_LABEL[q.type]}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{q.category}</span>
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${getDifficultyColor(q.difficulty)}`}>{q.difficulty}</span>
                      </div>
                      <div className="mt-4 text-base font-semibold leading-7">{q.question}</div>
                      <div className="mt-3 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        标准答案：
                        {q.type === "single" && ` ${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`}
                        {q.type === "boolean" && ` ${q.answer ? "正确" : "错误"}`}
                        {q.type === "fill" && ` ${q.answerText}`}
                      </div>
                      <div className="mt-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-700">
                        <span className="font-semibold text-slate-900">解析：</span> {q.explanation}
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => {
                            setTab("practice");
                            setQuestionOrder([q.id, ...filteredQuestions.filter((item) => item.id !== q.id).map((item) => item.id)]);
                            setCurrentIndex(0);
                            resetInputState();
                          }}
                          className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
                        >
                          立即重练
                        </button>
                        <button
                          onClick={() => setWrongSet((prev) => prev.filter((id) => id !== q.id))}
                          className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700"
                        >
                          移出错题本
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
(() => {
  const bank = new Map(questions.map(q => [q.id, q]));
  function work(ids, html) {
    for (const id of ids.split(" ")) bank.get(id).answerWork = html;
  }
  function before(id, html) {
    const q = bank.get(id);
    q.answer = html + q.answer;
  }
  const formula = (...lines) => lines.map(s => '<div class="answer-formula">' + s + '</div>').join("");
  const states = rows => table(["条件", "输出"], rows);

  // 第 8 章：按电容充放电的起点、终点列式，再读波形。
  const mono = formula("u꜀(t) = VCC(1 − e<sup>−t/RC</sup>)",
    "u꜀(t𝑤) = ⅔ VCC　⇒　t𝑤 = RC ln 3 ≈ 1.1RC");
  work("p1-c6 p3-c5", mono);
  work("p2-c8", formula("tH = (R₁ + R₂)C ln 2，　tL = R₂C ln 2",
    "T = tH + tL = (R₁ + 2R₂)C ln 2"));
  before("p5-d4", table(["阶段", "电容电压", "输出"], [
    ["稳态", "约 0 V", "低"], ["负脉冲触发", "经 R₁ 从 0 开始充电", "跳高"],
    ["达到 ⅔ VCC", "经放电管迅速回到 0", "跳低"]]) +
    formula("1 − e<sup>−t𝑤/(R₁C₁)</sup> = ⅔"));
  before("p6-d4", table(["稳态区间", "电容电压", "持续时间"], [
    ["输出高", "4 V → 8 V", "(R₁ + R₂)C₁ ln 2"],
    ["输出低", "8 V → 4 V", "R₂C₁ ln 2"]]) +
    formula("T = (R₁ + 2R₂)C₁ ln 2"));
  before("p7-d4", formula("Uₜ₊ = U₅ = 10 V，　Uₜ₋ = U₅/2 = 5 V",
    "ΔUₜ = Uₜ₊ − Uₜ₋ = 5 V") +
    states([["输入上升越过 10 V", "VCC → 0"], ["输入下降越过 5 V", "0 → VCC"], ["两阈值之间", "保持上次输出"]]));
  before("p9-d4", table(["沿原图从左到右", "输出"], [["首次上穿上阈值", "高 → 低"],
    ["回落但仍高于下阈值，随后再次升高", "保持低"], ["下穿下阈值", "低 → 高"], ["末次上穿上阈值", "高 → 低"]]));
  work("p10-d6", formula("RC = 10³ × 20 × 10⁻⁶ s = 20 ms",
    "t𝑤 = 20 ln 3 ms ≈ 21.97 ms"));

  // 第 9～11 章：保留选择题判分键，计算式只在提交后显示。
  work("p2-c9", formula("|V₀| = (R𝒇/R) · |Vᴿ| · Nᴮ/2ᴺ", "R𝒇/R = 1　⇒　R𝒇 = R"));
  bank.get("p2-f7").answer = table(["第一空 · 输入电压", "第二空 · 参考电压"],
    [["定时积分（固定 T₁）", "定值积分（反向积至零，测 T₂）"]]) +
    formula("|Vᵢ|T₁ = |Vᴿ|T₂");
  work("p6-c9", formula("5.1 V / 5 mV = 1020", "2⁹ = 512 < 1020 ≤ 1024 = 2¹⁰　⇒　至少 10 位"));
  work("p9-c7", formula("(10010001)₂ = 2⁷ + 2⁴ + 1 = 145", "V₀ = 145 × 0.01 V = 1.45 V"));
  work("p10-t9", "<p>D/A：数字量 → 模拟量；A/D：模拟量 → 数字量。</p>");
  work("p5-c9 p9-c6", formula("8K = 8 × 1024 = 2¹³ 个地址　⇒　13 条地址线"));
  bank.get("p8-f6").answer = formula("4K = 2¹² 个字　⇒　地址线 12 条", "每字 8 位　⇒　数据线 8 条");
  bank.get("p2-f8").answer = table(["第一空 · 逻辑实现", "第二空 · 存储工艺"], [["乘积项", "EEPROM（E²PROM）"]]);
  work("p1-c9 p3-c7", "<p>本题所指的 SRAM 型 FPGA 用查找表保存逻辑函数的真值。</p>");
  work("p4-c7", "<p>按题中传统 CPLD 结构，逻辑由乘积项实现，配置用 EEPROM 保存。</p>");
  work("p2-c10", table(["器件", "与阵列", "或阵列"], [["PROM", "固定", "可编程"], ["PLA", "可编程", "可编程"], ["题中的 GAL", "可编程", "固定"]]));

  // 第 12 章：将接口约定、边界输入和计数关系放在参考程序前。
  before("p1-h1", formula("EN = 1：S = {0,A} − {0,B} − Ci（17 位）",
    "Diff = S[15..0]，Co = S[16]", "A = B，Ci = 1　⇒　Diff = FFFF₁₆，Co = 1",
    "EN = 0：Diff = 0，Co = 0"));
  before("p1-h2", formula("N = 1000，计数 0～999", "高电平 0～9：10 拍；低电平 10～999：990 拍",
    "fMc = fInclk/1000，占空比 = 10/1000 = 1%"));
  before("p2-h2", formula("0 → 1 → 2 → 3 → 4 → 0，每 5 拍翻转一次", "一个完整周期 = 2 × 5 拍，故 fpf = fᵢₙ/10"));
  const decode = (activeHigh) => states([
    ["EN = 0", activeHigh ? "00000000" : "11111111"],
    ["EN = 1，地址 = 010", activeHigh ? "00000100" : "11111011"],
    ["EN = 1，地址 = k", activeHigh ? "第 k 位为 1，其余为 0" : "第 k 位为 0，其余为 1"]]);
  before("p3-h1", decode(true));
  before("p6-h1", decode(false));
  before("p3-h2", formula("半周期 = 100/2 = 50 拍", "计到 49 后清零并翻转 fb；高 50 拍、低 50 拍"));
  before("p4-h1", "<p>取 IN[7] 优先级最高。EN = 1 时，Code 等于最高有效位的下标；例如 IN = 00101000 时输出 101。禁用或无请求时约定输出 000。</p>");
  before("p4-h2", formula("周期 = 100 拍；高电平 = 100 × 1% = 1 拍", "phase = 0 时 mc = 1；phase = 1～99 时 mc = 0"));
  before("p5-h1", table(["H", "M", "L", "code"], [["1","×","×","11"], ["0","1","×","10"], ["0","0","1","01"], ["0","0","0","00"]]) + formula("4 种结果需要 2 位；code₁ = H + M，code₀ = H + M̅L"));
  before("p7-h1", table(["条件","DY","XY","XD"], [["EN = 0","0","0","0"],["EN = 1，A > B","1","0","0"],["EN = 1，A < B","0","1","0"],["EN = 1，A = B","0","0","1"]]));
  before("p11-h7", "<p>约定 D[6..0] 按 a～g 排列，低电平点亮。</p>" +
    table(["BCD 输入（EN = 1）","段码","VALID"], [
      ...["0000001","1001111","0010010","0000110","1001100","0100100","0100000","0001111","0000000","0000100"].map((v,i)=>[i.toString(2).padStart(4,"0"),v,"1"]),
      ["1010～1111 或 EN = 0","1111111","0"]]));

  // 第 13 章：分频参数与计数边界分开列出，再接各模块代码。
  before("p2-h3", formula("1000 Hz ÷ 1000 = 1 Hz，每 1000 拍更新一次") +
    states([["INK = 1","… → 58 → 59 → 0"],["INK = 0","… → 1 → 0 → 59"]]));
  before("p3-h3", formula("2000/2 = 1000 拍，T = 500 ms", "高 10 拍（5 ms），低 990 拍（495 ms）") +
    states([["IN = 0","98 → 99 → 0"],["IN = 1","1 → 0 → 99"]]));
  before("p4-h3", formula("4000/4 = 1000 拍，T = 250 ms", "高 20 拍（5 ms），低 980 拍（245 ms）",
    "每个脉冲只加一次；Hw:Lw 按 BCD 经 09 → 10、49 → 00"));
  before("p5-h2", formula("1 kHz ÷ 1000 = 1 Hz", "每秒个位加 1；09 → 10 时向十位进位，59 → 00"));
  before("p6-h2", formula("1000 拍 → 1 个秒使能", "BCD 状态：09 → 10，19 → 20，23 → 00"));
  before("p7-h2", table(["条件（按优先级）","24 位 Q 的次态"], [
    ["CLR = 0","立即清零"],["CLR = 1，时钟上升沿且 LOAD = 1","装入 data[23:0]"],
    ["LOAD = 0，EN = 1 且到秒","(Q + 1) mod 2²⁴"],["其余","保持 Q"]]));
  before("p11-h8", formula("1000 kHz ÷ 1000 ÷ 1000 = 1 Hz",
    "EN = 1：97 → 98 → 00；EN = 0：01 → 00 → 98",
    "十位 = ⌊计数值/10⌋，个位 = 计数值 mod 10；两路分别接显示译码器"));
})();

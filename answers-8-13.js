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

  // 每个代码块就是一个完整的 .tdf 文件。多模块题把顶层放在最后。
  function solve(id, files, steps, intro = "", diagram = "") {
    const q = bank.get(id);
    q.answer = intro + files.map(src => {
      const name = src.match(/SUBDESIGN (\w+)/)[1];
      const body = src.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
      return '<p><strong>' + name + '.tdf</strong> · AHDL</p><pre class="ahdl"><code>' + body + '</code></pre>';
    }).join("") + diagram;
    q.explanation = '<ol>' + steps.map(x => '<li>' + x + '</li>').join("") + '</ol>';
    delete q.note;
  }
  solve("p1-h1", [`SUBDESIGN Qianqi
(
  A[15..0], B[15..0] : INPUT;
  EN, Ci : INPUT;
  Diff[15..0], Co : OUTPUT;
)
BEGIN
  IF EN THEN
    (Co, Diff[]) =
      (0,A[]) - (0,B[]) - (0,Ci);
  ELSE
    (Co, Diff[]) = 0;
  END IF;
END;`], ["A 是被减数，B 是减数，低位借来的 Ci 也要减掉。Ci 也补 0 组成位组，两数前各补一位 0，把减法扩展到 17 位。","高位 Co 表示借位，低 16 位为差。例：A=B 且 Ci=1，结果是 17 个 1，故 Co=1。","题目未指定禁用输出，这里 EN=0 时全部输出 0。"]);

  solve("p1-h2", [`SUBDESIGN Div1000
(
  Inclk, EN : INPUT;
  Mc : OUTPUT;
)
VARIABLE
  c[9..0] : DFF;
BEGIN
  c[].clk = Inclk;
  IF !EN # (c[] == 999) THEN
    c[] = 0;
  ELSE
    c[] = c[] + 1;
  END IF;
  Mc = EN & (c[] < 10);
END;`], ["千分频需要 1000 个状态，9 位只能表示 512 种，故用 10 位 DFF，循环数 0～999。","1000 × 1% = 10。取 0～9 为高电平，余下 990 拍为低。","符号 # 表示或。EN=0 时立即禁止输出，下个上升沿把计数值清零。"]);

  function square(name, output, bits, last) {
    return `SUBDESIGN ${name}
(
  inclk : INPUT;
  ${output} : OUTPUT;
)
VARIABLE
  a[${bits-1}..0] : DFF;
  fp : DFF;
BEGIN
  a[].clk = inclk;
  fp.clk = inclk;
  ${output} = fp.q;
  IF a[].q == ${last} THEN
    a[] = 0;
    fp = !fp;
  ELSE
    a[] = a[] + 1;
    fp = fp;
  END IF;
END;`;
  }
  solve("p2-h2",[square("B","fpf",3,4)],["每 5 拍翻转一次，翻转两次才是完整周期，故输出频率为输入的 1/10。","0～4 共 5 个状态，需要 3 位。a 和 fp 共用输入时钟，非终值时 fp 保持。"],'<p>依次填入</p><ol>'+["a[2..0] : DFF","a[].clk = inclk","a[].q == 4","ELSE","END IF"].map(x=>'<li><code>'+x+'</code></li>').join("")+'</ol>');
  solve("p3-h2",[square("Square100","fb",6,49)],["100 分频且高低各占一半，每隔 50 拍翻转一次。","从 0 数到 49，需 6 位。若数到 99 才翻转，输出就会变成 200 分频。"]);

  solve("p3-h1",[`SUBDESIGN Decode
(
  Decode[2..0], EN : INPUT;
  out[7..0] : OUTPUT;
)
BEGIN
  FOR i IN 0 TO 7 GENERATE
    out[i] = EN & (Decode[] == i);
  END GENERATE;
END;`],["FOR GENERATE 展开为 8 个并行等式。每一路都比较输入地址与自己的编号，无需手写八个输出等式。","EN=1 且地址为 010 时，仅 out[2] 为 1，整组为 00000100。EN=0 时全为 0。"]);
  solve("p6-h1",[`SUBDESIGN LowDec
(
  IN2, IN1, IN0, EN : INPUT;
  OUT[7..0] : OUTPUT;
)
VARIABLE
  a[2..0] : NODE;
BEGIN
  a[] = (IN2,IN1,IN0);
  FOR i IN 0 TO 7 GENERATE
    OUT[i] = !(EN & (a[] == i));
  END GENERATE;
END;`],["把 IN2、IN1、IN0 从高到低组成地址。OUT[7..0] 依次对应题中 OUT7～OUT0。","低有效要把整个选中条件取反。EN=1 且地址为 010 时输出 11111011，禁止时输出 11111111。"]);

  solve("p4-h1",[`SUBDESIGN Code
(
  IN[7..0], EN : INPUT;
  Code[2..0] : OUTPUT;
)
BEGIN
  IF !EN THEN Code[] = 0;
  ELSIF IN[7] THEN Code[] = 7;
  ELSIF IN[6] THEN Code[] = 6;
  ELSIF IN[5] THEN Code[] = 5;
  ELSIF IN[4] THEN Code[] = 4;
  ELSIF IN[3] THEN Code[] = 3;
  ELSIF IN[2] THEN Code[] = 2;
  ELSIF IN[1] THEN Code[] = 1;
  ELSE Code[] = 0;
  END IF;
END;`],["题目未给顺序，约定 IN[7] 最高。ELSIF 从上到下只取第一个成立的分支。例如第 5、3 位同时为 1，输出 5，即 101。","仅第 0 位有效、全无请求和禁用都输出 000。要区分这些情况还需标志位，题目未要求。"]);
  solve("p4-h2",[`SUBDESIGN Pulse100
(
  inclk : INPUT;
  mc : OUTPUT;
)
VARIABLE
  c[6..0] : DFF;
BEGIN
  c[].clk = inclk;
  IF c[] == 99 THEN
    c[] = 0;
  ELSE
    c[] = c[] + 1;
  END IF;
  mc = (c[] == 99);
END;`],["100 个输入周期组成一个输出周期，计数 0～99，需 7 位。","100 × 1% = 1，只在计到 99 时输出高电平。每周期只高一拍，不能用每 50 拍翻转的方波写法。"]);
  solve("p5-h1",[`SUBDESIGN Pri3
(
  H, M, L : INPUT;
  code[1..0] : OUTPUT;
)
BEGIN
  IF H THEN code[] = 3;
  ELSIF M THEN code[] = 2;
  ELSIF L THEN code[] = 1;
  ELSE code[] = 0;
  END IF;
END;`],["三种请求加无请求共四种结果，最少用两位。依次约定 H、M、L、无请求为 11、10、01、00。","H 放在第一项，所以 H 和 M 同时为 1 时仍输出 11。"]);
  solve("p7-h1",[`SUBDESIGN Compare12
(
  A[11..0], B[11..0], EN : INPUT;
  DY, XY, XD : OUTPUT;
)
BEGIN
  DY = EN & (A[] > B[]);
  XY = EN & (A[] < B[]);
  XD = EN & (A[] == B[]);
END;`],["按无符号数直接比较两组 12 位数据，三个比较结果分别表示大于、小于、等于。","EN=1 时仅一路为 1。每路都与 EN 相与，禁用时三个输出全为 0。"]);

  const seg = `SUBDESIGN Seg7
(
  A[3..0], EN : INPUT;
  D[6..0], VALID : OUTPUT;
)
BEGIN
  VALID = EN & (A[] <= 9);
  IF EN THEN
    CASE A[] IS
      WHEN 0 => D[] = B"0000001";
      WHEN 1 => D[] = B"1001111";
      WHEN 2 => D[] = B"0010010";
      WHEN 3 => D[] = B"0000110";
      WHEN 4 => D[] = B"1001100";
      WHEN 5 => D[] = B"0100100";
      WHEN 6 => D[] = B"0100000";
      WHEN 7 => D[] = B"0001111";
      WHEN 8 => D[] = B"0000000";
      WHEN 9 => D[] = B"0000100";
      WHEN OTHERS => D[] = 127;
    END CASE;
  ELSE
    D[] = 127;
  END IF;
END;`;
  solve("p11-h7",[seg],["约定 D[6..0] 按 a、b、c、d、e、f、g 排列。共阳极低电平点亮，数字 0 只熄灭 g 段，故段码是 0000001。","只在使能且输入为 0～9 时置 VALID。非法码和禁用都输出 127，即七位全 1，全部熄灭。"]);

  // 第 13 章：独立分频器 + 在顶层完成计数。用寄存器输出脉冲，避免组合译码毛刺作时钟。
  const divider = (width = 1) => `SUBDESIGN Pulse1k
(
  clk : INPUT;
  pulse : OUTPUT;
)
VARIABLE
  c[9..0], p : DFF;
BEGIN
  c[].clk = clk;
  p.clk = clk;
  IF c[] == 999 THEN
    c[] = 0;
  ELSE
    c[] = c[] + 1;
  END IF;
  p = (c[] >= ${1000-width});
  pulse = p.q;
END;`;
  const proto = 'FUNCTION Pulse1k(clk)\n  RETURNS (pulse);';
  const hint = '<p>分频与计数分开写，最后一个文件为顶层。各题独立建工程，同名分频器按本题脉宽选用。</p>';
  const pulseStep = "分频器用 10 位寄存器循环数 0～999。p 把判断结果锁存一拍，后级只在输出脉冲上升沿更新一次。";
  function reversible(name, dir, top, bits) {
    return `${proto}
SUBDESIGN ${name}
(
  Clock, ${dir} : INPUT;
  Q[${bits-1}..0] : OUTPUT;
)
VARIABLE
  n[${bits-1}..0] : DFF;
BEGIN
  n[].clk = Pulse1k(Clock);
  IF ${dir==="IN"?"!":""}${dir} THEN
    IF n[] == ${top} THEN
      n[] = 0;
    ELSE
      n[] = n[] + 1;
    END IF;
  ELSE
    IF n[] == 0 THEN
      n[] = ${top};
    ELSE
      n[] = n[] - 1;
    END IF;
  END IF;
  Q[] = n[];
END;`;
  }
  solve("p2-h3",[divider(),reversible("Rev60","INK",59,6)],["1000 Hz ÷ 1000 = 1 Hz。"+pulseStep,"只要求计数，用 6 位二进制即可表示 0～59。INK=1 加，59 的下一拍回 0。INK=0 减，0 的下一拍回 59。"],hint);
  solve("p3-h3",[divider(10),reversible("Rev100","IN",99,7)],["2000 ÷ 2 = 1000。高电平占 1%，故选 990～999 共 10 拍，即 5 ms。"+pulseStep,"本题方向相反，!IN 成立时加，99 → 0。IN=1 时减，0 → 99。无需显示译码，7 位二进制足够。"],hint);
  function bcd(mod, clk) {
    const last = mod - 1;
    return `${proto}
SUBDESIGN Bcd${mod}
(
  ${clk} : INPUT;
  Hw[3..0], Lw[3..0] : OUTPUT;
)
VARIABLE
  h[3..0], l[3..0] : DFF;
BEGIN
  (h[],l[]).clk = Pulse1k(${clk});
  IF (h[] == ${Math.floor(last/10)}) & (l[] == ${last%10}) THEN
    h[] = 0;
    l[] = 0;
  ELSIF l[] == 9 THEN
    h[] = h[] + 1;
    l[] = 0;
  ELSE
    h[] = h[];
    l[] = l[] + 1;
  END IF;
  Hw[] = h[];
  Lw[] = l[];
END;`;
  }
  const digits = "十位 h、个位 l 各用 4 位 BCD，直接接显示译码器。先判断整组末态，再判断个位是否为 9，最后处理普通加一。";
  solve("p4-h3",[divider(20),bcd(50,"Clock")],["4000 ÷ 4 = 1000。高电平占 2%，取 980～999 共 20 拍，即 5 ms。"+pulseStep,digits,"09 → 10 需要进位，49 → 00 必须优先清零，否则会出现 50。"],hint);
  solve("p5-h2",[divider(),bcd(60,"INK")],["1 kHz 经千分频得 1 Hz。"+pulseStep,digits,"个位从 9 回 0 时十位加一，59 要直接回 00。题中 INK 是时钟。"],hint);
  solve("p6-h2",[divider(),bcd(24,"K")],["K 为 1000 Hz，千分频后每秒更新一次。"+pulseStep,digits,"19 → 20 正常进位，23 → 00 提前回零。十位等于 2 时个位最多到 3。"],hint);

  solve("p7-h2",[`SUBDESIGN SecEn
(
  clk, CLR : INPUT;
  tick : OUTPUT;
)
VARIABLE
  c[9..0] : DFF;
BEGIN
  c[].clk = clk;
  c[].clrn = CLR;
  tick = (c[] == 999);
  IF c[] == 999 THEN
    c[] = 0;
  ELSE
    c[] = c[] + 1;
  END IF;
END;`,`FUNCTION SecEn(clk,CLR)
  RETURNS (tick);
SUBDESIGN Count24
(
  INK, LOAD, CLR, EN : INPUT;
  data[23..0] : INPUT;
  Q[23..0] : OUTPUT;
)
VARIABLE
  n[23..0] : DFF;
  sec : NODE;
BEGIN
  sec = SecEn(INK,CLR);
  n[].clk = INK;
  n[].clrn = CLR;
  IF LOAD THEN
    n[] = data[];
  ELSIF EN & sec THEN
    n[] = n[] + 1;
  ELSE
    n[] = n[];
  END IF;
  Q[] = n[];
END;`],["题目是 24 位，直接用 24 个 DFF，最大值加一自然回零。不要在 23 清零。","约定 CLR 低有效异步清零，LOAD 在 INK 上升沿优先装入。这样置数不用等一秒。","分频器在 999 时给一拍使能。只有 EN=1 且到秒才加一，其他时间保持。"],hint);

  solve("p11-h8",[divider(),seg,`${proto}
FUNCTION Seg7(A[3..0],EN)
  RETURNS (D[6..0],VALID);
SUBDESIGN Rev99
(
  Clock, EN : INPUT;
  tens_seg[6..0] : OUTPUT;
  ones_seg[6..0] : OUTPUT;
)
VARIABLE
  ms, sec : NODE;
  h[3..0], l[3..0] : DFF;
  hi, lo : Seg7;
BEGIN
  ms = Pulse1k(Clock);
  sec = Pulse1k(ms);
  (h[],l[]).clk = sec;
  IF EN THEN
    IF (h[] == 9) & (l[] == 8) THEN
      h[] = 0;
      l[] = 0;
    ELSIF l[] == 9 THEN
      h[] = h[] + 1;
      l[] = 0;
    ELSE
      h[] = h[];
      l[] = l[] + 1;
    END IF;
  ELSE
    IF (h[] == 0) & (l[] == 0) THEN
      h[] = 9;
      l[] = 8;
    ELSIF l[] == 0 THEN
      h[] = h[] - 1;
      l[] = 9;
    ELSE
      h[] = h[];
      l[] = l[] - 1;
    END IF;
  END IF;
  hi.A[] = h[];
  lo.A[] = l[];
  hi.EN = VCC;
  lo.EN = VCC;
  tens_seg[] = hi.D[];
  ones_seg[] = lo.D[];
END;`],["1000 kHz = 1 000 000 Hz。两次调用 Pulse1k，先得到 1 kHz，再得到 1 Hz。每秒上升沿计数一次。","模 99 的有效范围是 00～98。EN=1 加，优先处理 98 → 00，再处理 09 → 10 这样的进位。","EN=0 减，优先处理 00 → 98，再处理 10 → 09 这样的借位。","hi 和 lo 复用第十二章第 20 题的 Seg7。两个显示使能一直为 1，方向信号 EN 不控制显示。"],'<p>顶层 Rev99 两次调用千分频器，十位、个位各接一个 Seg7。</p><img class="zoomable drawn" src="assets/recall-2025-hdl-answer.svg?v=3" alt="两级千分频、模 99 可逆计数器和两位共阳极显示译码器">' + hint);

})();

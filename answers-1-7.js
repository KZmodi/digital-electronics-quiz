(() => {
  const byId = new Map(questions.map(q => [q.id, q]));
  const set = (id, answer) => { byId.get(id).answer = answer; };
  const add = (id, html) => set(id, byId.get(id).answer + html);
  const pictureOnly = (id, drawing) => set(id,
    byId.get(id).answer.replace(/\s*<img\b[^>]*>/g, "") + drawing);
  const math = (...lines) => lines.map(line => {
    const spaced = line.replace(/<[^>]*>|&[\w#]+;|[+＝=]/g, token =>
      /^[+＝=]$/.test(token) ? " " + token + " " : token);
    return '<div class="answer-formula">' + spaced + "</div>";
  }).join("");
  const sub = (symbol, index) => symbol + "<sub>" + index + "</sub>";
  const d = i => sub("D", i);
  const y = i => n(sub("Y", i));
  const group = (title, content) => "<p><strong>" + title + "</strong></p>" + content;
  const cases = (addresses, values, label) => table([addresses, label], values.map((v,i) =>
    [i.toString(2).padStart(addresses.length, "0"), v]));
  const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  const line = tracePath;
  const text = (x, y, value, align = "start", size = 17) =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + align + '" dominant-baseline="middle" fill="#172e38" stroke="none" font-family="sans-serif" font-size="' + size + '">' + esc(value) + "</text>";
  const rect = (x, y, w, h, extra = "") =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" ' + extra + '/>';
  const circle = (x, y, r, extra = "") =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + extra + '/>';
  const inv = (x, y) => circle(x, y, 5, 'fill="white"');
  const gate = (x, y, sign, invert = false, height = 40) =>
    rect(x, y-height/2, 42, height, 'fill="white"') + text(x+21, y, sign, "middle", 23) +
    (invert ? inv(x+47, y) : "");
  const left = (x, y, label, x0 = 12) =>
    text(x0, y, label) + line("M" + (x0 + 9*label.length+8) + " " + y + "H" + x);
  const right = (x, y, label, end) =>
    line("M" + x + " " + y + "H" + end) + text(end + 7, y, label);
  const fig = (w, h, content, label) => answerGraphic(w, h, content, label);
  const net = (x, y, label, target) =>
    text(x, y-8, label) + line("M" + x + " " + y + "H" + target);
  // Pin arrays use [name, external signal, active-low]. Null leaves a pin available for explicit wiring.
  const chip = (x, top, width, title, inputs, outputs, pitch = 28, lead = 67) => {
    const height = 54 + pitch * Math.max(inputs.length, outputs.length);
    const center = i => top + 50 + i * pitch;
    return rect(x, top, width, height, 'fill="white"') + text(x + width/2, top+19, title, "middle") +
      inputs.map(([name, signal, low], i) => {
        const y = center(i);
        const end = x - (low ? 10 : 0);
        return text(x+10,y,name) + (signal == null ? "" :
          text(x-lead-4,y,signal,"end") + line("M"+(x-lead)+" "+y+"H"+end)) +
          (low ? inv(x-5,y) : "");
      }).join("") + outputs.map(([name, signal, low], i) => {
        const y = center(i);
        return text(x+width-9,y,name,"end") + (low ? inv(x+width+5,y) : "") +
          right(x+width+(low?10:0),y,signal ?? "",x+width+(signal ? 42 : 22));
      }).join("");
  };
  const noImages = html => html.replace(/\s*<img\b[^>]*>/g, "");
  const tableOnly = html => (html.match(/<table>[\s\S]*?<\/table>/g) ?? []).join("");

  // 第 3 章。按格雷码绘制分组，跨边的同组轮廓使用同一种颜色和编号。
  const kmGroups = {
    "p1-s2": [[0,2,8,10],[5,7,13,15],[4,5]],
    "p2-s1": [[0,2,8,10],[2,6]],
    "p3-s2": [[2,3,6,7,10,11,14,15],[1,3,5,7,9,11,13,15],[8,9,10,11]],
    "p4-s2": [[0,1,2,3,4,5,6,7],[0,1,2,3,8,9,10,11],[0,1,4,5,8,9,12,13],[0,2,4,6,8,10,12,14]],
    "p5-s2": [[4,6,12,14],[1,3,9,11],[1,3,5,7]],
    "p6-s2": [[5,7,13,15],[0,2,8,10]],
    "p7-s2": [[0,1,8,9],[1,5,9,13],[14,15]],
    "p8-s2": [[8,10,12,14],[1,3,5,7],[6,7,14,15]],
    "p9-s2": [[0,1,4,5,8,9,12,13],[0,2,8,10]],
    "p10-s1": [[8,9,10,11,12,13,14,15],[0,2,4,6,8,10,12,14]],
    "p10-s2": [[4,5,6,7,12,13,14,15],[1,3,5,7],[10,11,14,15]]
  };
  const kmTerms = {
    "p1-s2": [n("B")+n("D"),"BD",n("A")+"B"+n("C")],
    "p2-s1": ["B+D","A+"+n("C")+"+D"],
    "p3-s2": ["C","D","A"+n("B")],
    "p4-s2": [n("A"),n("B"),n("C"),n("D")],
    "p5-s2": ["B"+n("D"),n("B")+"D",n("A")+"D"],
    "p6-s2": ["BD",n("B")+n("D")],
    "p7-s2": [n("B")+n("C"),n("C")+"D","ABC"],
    "p8-s2": [n("A")+"+D","A+"+n("D"),n("B")+"+"+n("C")],
    "p9-s2": [n("C"),n("B")+n("D")],
    "p10-s1": ["A",n("D")],
    "p10-s2": ["B",n("A")+"D","AC"]
  };
  const grayCodes = ["00","01","11","10"];
  const grayOrder = [0,1,3,2];
  const colors = ["#a83724","#14646a","#623b92","#8a5b14"];
  const splitRuns = list => list.reduce((runs, i) => {
    const last = runs.at(-1);
    if (last && last[1] === i-1) last[1] = i;
    else runs.push([i,i]);
    return runs;
  }, []);
  function kmapAnswer(id, groups) {
    const values = [...tableOnly(byId.get(id).explanation).matchAll(/<td>([01×])<\/td>/g)].map(m => m[1]);
    const minterms = grayOrder.flatMap(ab => grayOrder.map(cd => 4*ab+cd));
    const circleZero = id === "p2-s1" || id === "p8-s2";
    const target = circleZero ? "0" : "1";
    if (values.length !== 16 || groups.some(g => g.some(m => ![target,"×"].includes(values[minterms.indexOf(m)])))) {
      throw new Error("Invalid Karnaugh map group: " + id);
    }
    const x0 = 64, y0 = 55, cell = 51;
    let drawing = text(11,36,"AB╲CD","start",13);
    for (let i=0; i<4; i++) {
      drawing += text(x0+cell*i+cell/2,35,grayCodes[i],"middle");
      drawing += text(39,y0+cell*i+cell/2,grayCodes[i],"middle");
      for (let j=0; j<4; j++) {
        const x=x0+cell*j, y=y0+cell*i;
        drawing += rect(x,y,cell,cell,'stroke="#7c8d95" stroke-width="1"');
      }
    }
    groups.forEach((members, i) => {
      const cells = members.map(m => minterms.indexOf(m));
      const rows = splitRuns([0,1,2,3].filter(k => cells.some(c => (c>>2)===k)));
      const cols = splitRuns([0,1,2,3].filter(k => cells.some(c => (c&3)===k)));
      const pad = 3 + 4*i;
      for (const [r1,r2] of rows) for (const [c1,c2] of cols) {
        drawing += rect(x0+c1*cell+pad,y0+r1*cell+pad,(c2-c1+1)*cell-2*pad,
          (r2-r1+1)*cell-2*pad,'rx="8" stroke="'+colors[i]+'"');
      }
    });
    values.forEach((v,i) => {
      const x=x0+cell*(i&3), y=y0+cell*(i>>2);
      drawing += text(x+cell/2,y+cell/2,v,"middle",20) + text(x+cell-8,y+10,minterms[i],"end",9);
    });
    return fig(286,275,drawing,"卡诺图，圈"+target+"。同色边框属于同一组");
  }
  for (const [id,groups] of Object.entries(kmGroups)) {
    const q=byId.get(id);
    set(id, math(q.answer) + kmapAnswer(id,groups) +
      table(["分组","方格下标","化简项"],groups.map((g,i) =>
        ['<b style="color:'+colors[i]+'">第 '+(i+1)+' 组</b>',g.join("、"),kmTerms[id][i]])));
  }
  const algebra = {
    "p1-s1": ["F = C["+n("B(C+D)") + "+(B+C)D]", "= C("+n("B")+"+"+n("C")+n("D") + "+BD+CD)", "= C"+n("B")+"+CD"],
    "p3-s1": ["F = AD("+n("B")+"C+B+"+n("C")+")", "= AD(B+C+"+n("C")+")", "= AD"],
    "p4-s1": ["F = A"+n("C")+"+ABC+C(A"+n("D")+"+D)", "= A"+n("C")+"+ABC+AC+CD", "= A+CD"],
    "p5-s1": ["L = B["+n("A")+"+"+n("C")+"+AD+C"+n("D")+"]", "= B["+n("A")+"+D+"+n("C")+"+C"+n("D")+"]", "= B"],
    "p6-s1": ["L = ACD + "+n("A")+"B"+n("C")+" + "+n("A")+"("+n("C")+"+B+D)", "= ACD + "+n("A")+"D + "+n("A")+n("C")+" + "+n("A")+"B", "= CD + "+n("A")+n("C")+" + "+n("A")+"B"],
    "p7-s1": ["P = ("+n("A")+"+B)(B+"+n("A")+"C) = B+"+n("A")+"C", "L = P("+n("A")+"+"+n("B")+"C)", "= "+n("A")+"B+"+n("A")+"C"],
    "p8-s1": ["Y = A + BCD + AD + B", "= A + B"],
    "p9-s1": ["F₁ = "+n("A")+"("+n("C")+"+"+n("B")+")+BC", "= "+n("A")+n("BC")+"+BC", "= "+n("A")+"+BC"],
  };
  for (const [id,steps] of Object.entries(algebra)) set(id, math(...steps));

  const recallTerm = n("A") + n("B") + "C";
  set("p11-s2",
    '<p><strong>最简与或式</strong></p>' + math("F = " + recallTerm + " + AD + BD") +
    '<ol class="answer-steps"><li>合并含 D 的三项。' +
    math("AD + ABD = AD", "AD + " + n("A") + "BD = D(A + B)") +
    '</li><li>检验 CDEFG 能否删去。CDEFG = 1 时，C = D = 1。' +
    '<ul><li>A、B 至少一个为 1 时，D(A + B) = 1。</li>' +
    '<li>A = B = 0 时，' + recallTerm + ' = 1。</li></ul>' +
    '<p>两种情况下，剩余项都已使 F = 1，因此可删去 CDEFG。</p></li></ol>');

  // 第 5 章。每一根线对应一个引脚或有名称的网络，低有效端带反相泡。
  function decode138(groups, address = ["A","B","C"], enables = ["1","0","0"]) {
    const board = (x, top, width, pitch) => chip(x,top,width,"74LS138",
      [["A₂",address[0]],["A₁",address[1]],["A₀",address[2]],["ST₁",enables[0]],
        ["ST₂",enables[1],true],["ST₃",enables[2],true]],
      Array.from({length:8},(_,i)=>["Y"+("₇₆₅₄₃₂₁₀"[i]),null,true]),pitch,30);
    const drawGroup = ([pins, label], i) => {
      const y0 = 22 + i*92, yy = y0+31, x = 222;
      const box = gate(x,yy,"&",true,Math.max(48,12*pins.length+10));
      const links = pins.map((pin,j) => {
        const y = yy+12*(j-(pins.length-1)/2);
        return text(16,y,"Y̅"+String(pin).split("").map(digit=>"₀₁₂₃₄₅₆₇₈₉"[digit]).join(""),"start",12) +
          line("M49 "+y+"H"+x);
      }).join("");
      return box+links+right(x+52,yy,label,337);
    };
    if (groups.length !== 1) {
      return fig(376,330,board(86,15,162,31) +
        text(267,29,"低有效输出","start",12),"74LS138 地址和使能接线") +
        fig(395,Math.max(90,groups.length*92),groups.map(drawGroup).join(""),"低有效译码输出与非门接线");
    }
    const [pins, label] = groups[0];
    const x = 300, y = 158;
    const routing = [...pins].sort((a,b)=>b-a).map((pin,i) => {
      const yy = 65+(7-pin)*31, bend = 258 + (pins.length-1-i)*10;
      return line("M224 "+yy+"H"+bend+"V"+(y+18*(i-(pins.length-1)/2))+"H"+x);
    }).join("");
    return fig(416,325,board(74,15,128,31)+routing+gate(x,y,"&",true,84)+right(x+52,y,label,384),
      "74LS138 逐引脚连接至与非门");
  }

  function mux153(values, addresses = ["A","B"], result = "Y", title = "74LS153") {
    const pins = [["A₁",addresses[0]],["A₀",addresses[1]],["E","0",true],
      ...values.map((v,i)=>["D"+"₀₁₂₃"[i],v])];
    return fig(333,275,chip(103,12,124,title,pins,[["Y",result]],28,39),
      title+" 各地址、使能、数据及输出端的接线");
  }
  function nandSelection(first, second, result) {
    return fig(410,167,
      left(88,39,first[0])+left(88,65,first[1])+left(88,106,second[0])+left(88,132,second[1])+
      gate(88,52,"&",true,49)+gate(88,119,"&",true,49)+gate(266,85,"&",true,58)+
      line("M140 52H207V71H266 M140 119H207V99H266")+right(318,85,result,375),
      "两个二输入与非门的输出接入末级二输入与非门");
  }
  const inverter = (input, output) =>
    fig(215,66,left(77,33,input)+gate(77,33,"1",true)+right(129,33,output,181),"非门生成 "+output);
  const labeledLogic = (pins, output, sign, invert = false) =>
    fig(237,36+22*pins.length,pins.map((p,i)=>left(86,29+22*i,p)).join("")+
      gate(86,29+11*(pins.length-1),sign,invert,22*pins.length+2)+
      right(invert?138:128,29+11*(pins.length-1),output,184),output+" 的门电路");

  const muxCases = (id, values, diagramValues, extras = "", addresses = ["A","B"], result = "Y") =>
    set(id, noImages(byId.get(id).answer)+cases(addresses.join(""),values,"选通数据")+
      extras+mux153(diagramValues,addresses,result));
  set("p11-d4",
    group("（1）仅用与非门", math("F = BC + AC", "= "+n(n("BC")+" · "+n("AC"))) +
      nandSelection(["B","C"],["A","C"],"F")) +
    group("（2）74LS138 加与非门",
      math("F = "+n("A")+"BC + A"+n("B")+"C + ABC","= Σm(3, 5, 7)","= "+n(y(3)+y(5)+y(7))) +
      "<p>令 A₂A₁A₀ = ABC。ST₁ 接 1，两个低有效使能端接 0。</p>" +
      decode138([[[3,5,7],"F"]])));
  muxCases("p1-d2",[n("C"),"C","C",n("C")],["C̅","C","C","C̅"],inverter("C","C̅"),["A","B"],"Z");
  muxCases("p2-d2",["1","1",n("C"),"1"],["1","1","C̅","1"],inverter("C","C̅"),["A","B"],"Z");
  add("p1-d1",math("T = "+n("B")+"C，U = "+n(n("A")+"T"),"Z = AT + "+n("A")+n("T")+"D",
    "= "+n(n("AT")+" · "+n(n("A")+"UD"))));
  add("p2-d1",math("L = "+n("m₃")+" · "+n("m₅")+" · "+n("m₆")+" · "+n("m₇"),
    "= ΠM(3, 5, 6, 7)"));
  pictureOnly("p3-d1",fig(415,294,
    chip(84,12,132,"74LS138",[["A₂","0"],["A₁","A"],["A₀","B"],["ST₁","1"],["ST₂","0",true],["ST₃","0",true]],[["Y₀",null,true]],30,34)+
    line("M238 62H258V49H285")+net(248,79,"C",285)+gate(285,64,"&",true,52)+
    line("M337 64H368V112H261V186 M261 162H281 M261 186H281")+
    circle(261,174,3,'fill="#173e53"')+gate(281,174,"&",true,48)+right(333,174,"Y",379),
    "74LS138 的 Y₀ 与 C 进与非门，再用两输入并接的与非门反相"));
  for (const [id, values, connections] of [
    ["p3-d2",["C","D","CD",n("C")+"D"],["C","D","CD","C̅D"]],
    ["p4-d2",["1","1",n("C"),"0"],["1","1","C̅","0"]]
  ]) {
    const q = byId.get(id);
    const gates = id==="p3-d2" ? inverter("C","C̅") + labeledLogic(["C","D"],"CD","&") +
      labeledLogic(["C̅","D"],"C̅D","&") : inverter("C","C̅");
    set(id, group("（1）真值表",tableOnly(q.answer)) +
      group("（2）两次降维",tableOnly(q.explanation)) +
      group("（3）逻辑电路图",cases("AB",values,"数据端取值")+gates+mux153(connections)));
  }
  pictureOnly("p4-d1",fig(435,335,
    chip(74,15,128,"74LS138",[["A₂","A"],["A₁","B"],["A₀","C"],["ST₁","1"],["ST₂","0",true],["ST₃","0",true]],
      Array.from({length:8},(_,i)=>["Y"+"₇₆₅₄₃₂₁₀"[i],null,true]),31,30)+
    line("M224 127H301 M224 189H270V147H301")+
    net(211,230,"A",243)+net(211,250,"B",243)+net(211,270,"1",243)+gate(243,250,"&",true,59)+
    line("M295 250H298V167H301")+
    gate(301,147,"&",true,63)+right(353,147,"Y",401),
    "74LS138 的低有效 Y₃、Y₅ 与 A、B 的与非结果接入末级与非门"));
  set("p5-d1",math("Y = AB + "+n("A")+"C", "= "+n(n("AB")+" · "+n(n("A")+"C")), "= Σm(1, 3, 6, 7)") +
    group("（1）与非门",labeledLogic(["A","A"],"A̅","&",true)+nandSelection(["A","B"],["A̅","C"],"Y"))+
    group("（2）74LS153",cases("AB",["C","C","0","1"],"数据端取值")+mux153(["C","C","0","1"]))+
    group("（3）74LS138 加与非门",math("Y = "+n(y(1)+y(3)+y(6)+y(7)))+
      decode138([[[1,3,6,7],"Y"]])));
  set("p6-d1",math("T = A + "+n("D"))+
    cases("AD",["1","0","1","1"],"T")+
    cases("BC",["A","1","1","T"],"g")+
    fig(435,553,chip(85,11,125,"74LS153 ①",
      [["A₁","A"],["A₀","D"],["E","0",true],["D₀","1"],["D₁","0"],["D₂","1"],["D₃","1"]],
      [["Y",null]],28,34)+
      chip(242,283,125,"74LS153 ②",
        [["A₁","B"],["A₀","C"],["E","0",true],["D₀","A"],["D₁","1"],["D₂","1"],["D₃",null]],
        [["Y","g"]],28,34)+
      line("M232 61H259V267H161V501H242")+text(172,490,"T"),
      "第一片的正常输出 T 直接连接第二片的 D₃ 引脚")+
    "<p>① 的正常输出 T 接到 ② 的 D₃。两路的低有效使能均接 0。</p>");
  pictureOnly("p7-d1",fig(420,545,
    chip(103,12,154,"74154",[["A₃","D₃"],["A₂","D₂"],["A₁","D₁"],["A₀","D₀"],["G₁","0",true],["G₂","0",true]],
      Array.from({length:16},(_,i)=>["Y"+i,null,true]),29,44)+
    text(288,27,"右侧输出均低有效","start",13),"74154 地址使能与各低有效输出")+
    [[[0,3,5,6,9,10,12,15],"F₁"],[[7,11,13,14,15],"F₂"],[[9,10,11,12,13,14,15],"F₃"]].map(([pins,label])=>
      labeledLogic(pins.map(i=>"Y̅"+i),label,"&",true)).join(""));
  pictureOnly("p8-d4",fig(345,370,chip(105,12,124,"CT74LS151",
    [["A₂","A"],["A₁","B"],["A₀","C"],["G","0",true],
      ...["D","0","D","1","D","D","1","D̅"].map((v,i)=>["D"+"₀₁₂₃₄₅₆₇"[i],v])],
    [["Y","Y"]],25,40),"CT74LS151 逐脚接线，低有效使能接地")+inverter("D","D̅"));
  add("p8-d1","<p>只有 000 和 111 输出 1，属于三输入一致判别电路。</p>");
  pictureOnly("p9-d2",fig(352,119,left(75,34,"B")+left(75,61,"C")+gate(75,48,"≥1",false,53)+
    line("M117 48H178V43H213")+left(213,77,"A")+gate(213,60,"&",true,65)+right(265,60,"Y",319),
    "B、C 接或门，或门输出与 A 接与非门"));
  add("p10-d2","<p>等效于一位全加器，Y₁ 是和，Y₂ 是进位。</p>");
  pictureOnly("p10-d4",math("Mₗ = Σm(3, 7) = "+n(y(3)+y(7)),"Mₛ = Σm(1, 7) = "+n(y(1)+y(7)))+
    decode138([[[3,7],"Mₗ"],[[1,7],"Mₛ"]]));
  add("p11-d3",math("Z = "+n("A")+n("B")+n("C")+" + "+n("A")+"BC + A"+n("B")+"C + AB"+n("C"),
    "= Σm(0, 3, 5, 6)"));

  // 第 7 章。状态沿蛇形路径排列，回环和清零入口分开放置。
  const node = (x,y,label) => rect(x-26,y-14,52,28,'rx="10" fill="white"')+
    text(x,y,label,"middle",15);
  const arrow = (points, dash = false) => {
    const [x,y] = points.at(-1);
    const [sx,sy] = points.at(-2);
    const dx=Math.sign(x-sx), dy=Math.sign(y-sy);
    return '<path d="M'+points.map(p=>p.join(" ")).join(" L")+'"'+
      (dash ? ' stroke-dasharray="4 3"' : "")+'/>'+
      line("M"+(x-6*dx+4*dy)+" "+(y-6*dy-4*dx)+"L"+x+" "+y+
        "l"+(-6*dx-4*dy)+" "+(-6*dy+4*dx));
  };
  function cycle(states, label) {
    const count = Math.ceil(states.length/2);
    const positions = states.map((_,i)=>i<count ? [58+i*79,35] : [58+(2*count-1-i)*79,102]);
    const arrows = positions.map(([x,y],i)=>{
      const [nx,ny] = positions[(i+1)%positions.length];
      if (i===positions.length-1 && x!==nx) return arrow([[x,y+14],[x,132],[17,132],[17,ny],[nx-26,ny]]);
      if (i===positions.length-1) return arrow([[x-26,y],[17,y],[17,ny],[nx-26,ny]]);
      if (x===nx) return arrow([[x,y+14],[nx,ny-14]]);
      const dir=Math.sign(nx-x);
      return arrow([[x+26*dir,y],[nx-26*dir,ny]]);
    }).join("");
    return fig(110+(count-1)*79,150,arrows+
      positions.map(([x,y],i)=>node(x,y,states[i])).join(""),label);
  }
  const openPath = (states, label, asynchronous = false) => {
    const x=38, gap=67;
    return fig(x*2+gap*(states.length-1),58,states.map((state,i)=>
      node(x+gap*i,28,state)+(i<states.length-1 ?
        arrow([[x+gap*i+26,28],[x+gap*(i+1)-26,28]],asynchronous&&i===states.length-2) : "")
    ).join(""),label);
  };
  const seq = (start,end) => Array.from({length:end-start+1},(_,i)=>String(start+i));
  const bits = (s,width) => (+s).toString(2).padStart(width,"0");
  const binary = (start,end,width) => seq(start,end).map(s=>bits(s,width));
  function control161({clear = "1", load = "1", value = "0000", outputs = [], feedback = ""} = {}) {
    return fig(362,374,chip(124,12,133,"74LS161",
      [["CP","CP ↑"],["EP","1"],["ET","1"],["CR",clear,true],["LD",load,true],
        ...[3,2,1,0].map((index,i)=>["D"+"₀₁₂₃"[index],value[i]])],
      outputs.map(signal=>[signal,signal]),30,37)+text(20,352,feedback,"start",13),
      "74LS161 的时钟、使能、复位、置数及反馈引脚");
  }
  const edgeTable = (start,end,pattern) => table(["计数状态","选择输入","Y"],seq(start,end)
    .map((state,i)=>[bits(state,4),d(+state%8),pattern[i]]));
  add("p2-d3",math(n("LD")+" = "+n("CO")+"，预置数 = 1010"));
  add("p2-d5",math("T = (Rₐ + Rᵦ)C ln 2 ≈ 1.386 ms","f₀ = 1/T ≈ 721 Hz",
    "000 →¹ 001 →² 010 →³ 011 →⁴ 100 →⁵ 000 →⁶ 001"));
  add("p3-d3",math("P₆ = "+n("T₃")+"T₂T₁"+n("T₀"),"P₄ = "+n("U₃")+"U₂"+n("U₁")+n("U₀"),
    n("LD")+" = "+n("P₆ · P₄")));
  add("p3-d4",group("七个有效状态",cycle(binary(0,6,3),"同步七进制计数器状态转换图"))+
    openPath(["111","000"],"无效状态 111 在下一时钟沿回到 000"));
  add("p4-d3",cycle(binary(8,12,4),"模 5 的五个有效状态")+
    group("其余状态的入口",openPath(binary(0,4,4),"初始状态 0 到 4 的递增路径")+
      openPath(binary(4,8,4),"状态 4 到 8 并入循环的路径")+
      table(["现态","下一状态"],[["1101、1110、1111","1000"]])));
  const gateNetwork = (rows,title) => table(["门","输入","输出网络"],rows.map(([gate,input,output])=>[gate,input,output]))+
    "<p>"+title+"</p>";
  pictureOnly("p4-d4",group("组合逻辑接线",gateNetwork([
      ["非", "Q₀、Q₁、X（各用一门）","Q̅₀、Q̅₁、X̅"],
      ["异或","Q₁、X","P"],["与","Q̅₀、P","D₁"],["与","Q̅₁、Q₀、X̅","U"],
      ["与","Q₁、Q̅₀、X","V"],["或","U、V","D₀"],["与","Q̅₁、Q̅₀、X","Z"]
    ],"两个触发器共用 CP。端口 Q₁、Q₀ 与同名反馈网络相连。"))+
    labeledLogic(["Q₁","X"],"P","=1")+labeledLogic(["Q̅₀","P"],"D₁","&")+
    labeledLogic(["Q̅₁","Q₀","X̅"],"U","&")+labeledLogic(["Q₁","Q̅₀","X"],"V","&")+
    labeledLogic(["U","V"],"D₀","≥1")+labeledLogic(["Q̅₁","Q̅₀","X"],"Z","&")+
    fig(420,322,
      chip(192,12,137,"D 触发器 1",[["D","D₁"],["▷ CP","CP"]],[["Q","Q₁"]],31,57)+
      chip(192,171,137,"D 触发器 0",[["D","D₀"],["▷ CP","CP"]],[["Q","Q₀"]],31,57),
      "两个 D 触发器由组合逻辑 D₁、D₀ 驱动并共用 CP"));
  add("p5-d2",table(["X","装入后起点","最后有效状态","下一上升沿"],[
    ["0","1000","1111","装入 1000"],["1","1000","1100","装入 1000"]]));
  pictureOnly("p5-d3",cycle(binary(0,4,3),"模 5 状态循环")+
    table(["无效状态","下一有效状态"],[["101、110","010"],["111","000"]]));
  add("p6-d2",cases("M",[
    "加计数，检测到 1000 后异步装入 0100",
    "减计数，检测到 0111 后异步装入 0100"],"触发置数条件"));
  pictureOnly("p6-d3",cycle(["00","11","10"],"同步模 3 计数器状态图")+
    openPath(["01","11"],"无效状态 01 在一拍后进入 11"));
  add("p7-d2",group("X = 0",edgeTable(9,15,"1011010"))+
    group("X = 1",edgeTable(11,15,"10011")));
  function timing(signals, columnLabels, title, stride = 47, midStep = false) {
    const x=52, w=x+(columnLabels.length+1)*stride+12, top=47;
    const height=top+signals.length*39+12;
    const guides = columnLabels.map((label,i)=>{
      const xx=x+(i+1)*stride;
      return text(xx,21,label,"middle",12)+
        '<path d="M'+xx+' 33V'+(height-9)+'" stroke="#8799a0" stroke-dasharray="3 4"/>';
    }).join("");
    const drawSignals = signals.map(([name,values],i)=>{
      const baseline=top+i*39;
      const level=v=>baseline-(v===1?15:0);
      const offset=midStep&&name==="A"?Math.round(stride/2):0;
      let path="M"+x+" "+level(values[0]);
      values.slice(1).forEach((value,k)=>{
        path+=" H"+(x+(k+1)*stride-offset)+" V"+level(value);
        if (midStep&&name==="CP" && k<values.length-2) {
          path+=" H"+(x+(k+1)*stride+Math.round(stride/2))+" V"+level(1);
        }
      });
      return text(x-9,baseline-7,name,"end",15)+line(path+" H"+(w-9));
    }).join("");
    return fig(w,height,guides+drawSignals,title);
  }
  pictureOnly("p7-d3",timing([
    ["CP",[1,0,0,0,0,0]],["A",[0,0,1,1,0,1]],["Q₁",[0,0,1,0,1,0]],["Q₂",[0,0,0,1,0,1]]
  ],["↓1","↓2","↓3","↓4","↓5"],"CP 的下降沿、采样时的 A 及输出 Q₁、Q₂ 波形",47,true)+
    "<p>图中的 A 表示沿前的采样值。</p>");
  set("p8-d5",
    group("（1）异步清零法", math(n("CR")+" = "+n("Q₃Q₁"))+
      labeledLogic(["Q₃","Q₁"],"CR̅","&",true)+control161({clear:"CR̅",outputs:["Q₃","Q₁"]})+
      cycle(seq(0,9),"模 10 的 0 到 9 有效状态")+
      table(["无效状态","后续状态"],[["10、11、14、15","立即清零"],["12","下一拍到 13"],["13","下一拍到 14，立即清零"]])+
      openPath(["12","13","14","0"],"异步清零法：12 到 13 到 14，再异步回 0",true)+
      openPath(["10","0"],"10、11、14、15 均以相同方式异步回 0",true))+
    group("（2）同步置数法", math(n("LD")+" = "+n("Q₃Q₀"))+
      labeledLogic(["Q₃","Q₀"],"LD̅","&",true)+control161({load:"LD̅",outputs:["Q₃","Q₀"]})+
      cycle(seq(0,9),"模 10 的 0 到 9 有效状态")+
      ["10","12","14"].map(s=>openPath([s,String(Number(s)+1),"0"],"无效状态 "+s+" 的入环支路")).join("")));
  pictureOnly("p8-d6",timing([
    ["CP",[0,1,0,1,0,1,0,1,0]],["Q₀",[0,1,1,0,0,1,1,0,0]],["Q₁",[0,0,1,1,0,0,1,1,0]],
    ["Z₁",[0,1,0,0,0,1,0,0,0]],["Z₂",[0,0,1,0,0,0,1,0,0]],["Z₃",[0,0,0,1,0,0,0,1,0]]
  ],["↑1","↓1","↑2","↓2","↑3","↓3","↑4","↓4"],"两类边沿与五路输出对齐的波形图",34));
  pictureOnly("p9-d3",cycle(["000","101","100","011","010","001"],"同步模 6 的有效循环")+
    openPath(["111","110","001"],"两个无效状态回归有效循环"));
  add("p9-d5",math(n("Rd")+" = "+n("Q₃"))+inverter("Q₃","R̅d")+
    cycle(binary(0,7,4),"八进制计数器的有效循环")+
    group("无效状态",table(["现态","动作"],[["1000～1111","不等时钟，异步清为 0000"]])+
      openPath(["1000","0000"],"8 刚出现即异步回零，9 到 15 同样立即回零",true)));
  add("p10-d3",group("X = 1（箭头输出依次为 0、0、1）",
    cycle(["01","11","10"],"X 为 1 的模三计数循环，10 到 01 时输出 1"))+
    group("X = 0（输出始终为 0）",openPath(["11","00","01"],"X 为 0 时最终保持 01")+
      math("10 → 01，01 自环")));
  add("p10-d5",group("（1）上升沿装入预置数",
    timing([["CP",[0,1,0,1,0]],["LD̅",[0,0,0,0,0]],["Q₃",[0,1,1,1,1]],["Q₂",[1,1,1,1,1]],
      ["Q₁",[0,1,1,1,1]],["Q₀",[1,1,1,1,1]]],["↑1","↓","↑2","↓"],"低有效 LD 下连续装入 1111",41))+
    group("（2）六进制接线",math(n("CR")+" = "+n("Q₂Q₁"))+
      labeledLogic(["Q₂","Q₁"],"CR̅","&",true)+control161({clear:"CR̅",outputs:["Q₂","Q₁"]})+
      cycle(binary(0,5,4),"六个稳定计数状态")));
  add("p11-d5","<p>结论：010、100 是两个稳定状态，电路不构成计数器，不能自启动到同一个指定循环。</p>");
  add("p11-d6",table(["现态","个位 U","十位 T","下一稳定状态"],[
    ["09、19、…、49","装入 0","由 U₃ 下降触发 +1","10、20、…、50"],
    ["58","8 → 9","由 U₀ 上升触发装入 9","99"],
    ["99","9 → 0","由 U₃ 下降触发装入 0","00"]
  ]));

  // 第 4 章。用状态和电压表对齐题目中的各个输入条件。
  set("p8-d2",math("Y = A（B = 1）","Y = Z（B = 0）")+
    table(["A","B","输出 Y"],[[0,0,"Z"],[1,0,"Z"],[0,1,0],[1,1,1]])+
    "<p>Z 表示高阻态。B 是高有效使能。</p>");
  add("p8-d3",table(["uₐ","uₒ","连接 uₐ 的二极管"],[
    ["uₐ &lt; −10 V","−10 V","截止"],["uₐ &gt; −10 V","uₐ","导通"]
  ])+"<p>uₐ = −10 V 时，输出也为 −10 V。</p>");
  set("p10-d1",table(["输入 Vᵢ","三极管工作区","输出 Vₒ"],
    [["0.3 V","截止","约 5 V"],["5 V","饱和（按题用硅管开关近似）","V<sub>CE(sat)</sub>，理想约 0 V"]])+
    math("Iᵦ ≈ (5 − 0.7) / 10 kΩ = 0.43 mA"));
  // 第 6 章。方程同时标清现态和次态。
  set("p2-f5",math("D = J"+n("Qⁿ")+" + "+n("K")+"Qⁿ","Qⁿ⁺¹ = D"));
  set("p8-f4",math("Qⁿ⁺¹ = J"+n("Qⁿ")+" + "+n("K")+"Qⁿ"));
  set("p8-f5","4 位。");
  set("p9-f4","第 1 空：2 个稳态。第 2 空：1 位二进制数。");
  // 第 1 章。两道多选题保留原有判分选项。
  // 第 2 章。进制、位权和填空顺序直接写在答案中。
  set("p2-f1","丢弃最高位（符号位）向更高位产生的进位。");
  set("p8-f1",math("(30.25)₁₀ = (11110.01)₂ = (1E.4)₁₆"));
  set("p9-f1",math("第 1 空：(34.2)₈ = (11100.010)₂","第 2 空：98 的 8421 BCD 码为 1001 1000"));
})();

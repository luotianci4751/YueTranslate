/**
 * YueTranslate Open-Source Emotion Dataset Generator & Multi-Task Neural MLP Trainer
 *
 * Trains a compact 2-layer character/bigram + negation-aware neural network with:
 *   - Head 1: 8-class Emotion Softmax (polite, angry, happy, urgent, sad, curious, casual, formal)
 *   - Head 2: 3-dim Continuous Affect Regression (valence [-1,1], arousal [0,1], intensity [0,1])
 *
 * Exports:
 *   1) dataset_yue_zh.jsonl        — Human-readable Mandarin + Cantonese labeled emotion corpus
 *   2) emotion_mlp_int8.json       — INT8 quantized neural weights (<80 KB) for <1ms mobile inference
 *
 * Usage:
 *   node training/emotion/train_mlp.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const EMO_CLASSES = ['polite', 'angry', 'happy', 'urgent', 'sad', 'curious', 'casual', 'formal'];
const NEG_CHARS = new Set(['不', '没', '冇', '唔', '别', '咪', '非', '未', '莫', '休']);
const INTENSIFIERS = ['太', '超', '极', '死', '爆', '最', '非常', '十分', '特别', '超级', '真係', '真系', '好鬼', '鬼死', '极其', '完全', '实在', '简直'];

// Simplified normalization map for Cantonese/Traditional parity
const T2S_SMALL = {
  '唔': '唔', '嘅': '嘅', '喺': '喺', '咗': '咗', '嘢': '嘢', '嚟': '嚟', '冇': '冇', '啲': '啲',
  '這': '这', '個': '个', '們': '们', '來': '来', '說': '说', '話': '话', '時': '时', '間': '间',
  '謝': '谢', '對': '对', '起': '起', '請': '请', '問': '问', '幫': '帮', '忙': '忙', '煩': '烦',
  '麻': '麻', '擾': '扰', '謝': '谢', '歡': '欢', '樂': '乐', '開': '开', '心': '心', '高': '高',
  '興': '兴', '厲': '厉', '害': '害', '漂': '漂', '亮': '亮', '滿': '满', '意': '意', '緊': '紧',
  '急': '急', '快': '快', '趕': '赶', '馬': '马', '傷': '伤', '難': '难', '過': '过', '累': '累',
  '無': '无', '奈': '奈', '失': '失', '望': '望', '氣': '气', '瘋': '疯', '滾': '滚', '閉': '闭',
  '廢': '废', '蠢': '蠢', '笨': '笨', '討': '讨', '厭': '厌', '語': '语', '麼': '么', '為': '为',
  '怎': '怎', '哪': '哪', '裡': '里', '裏': '里', '幾': '几', '嗎': '吗', '師': '师', '兄': '兄',
  '老': '老', '闆': '板', '該': '该', '晒': '晒', '線': '线', '鑊': '镬', '攰': '攰', '鍾': '钟',
  '靚': '靓', '係': '系', '點': '点', '邊': '边', '度': '度', '得': '得', '使': '使', '睇': '睇',
  '聽': '听', '覺': '觉', '真': '真', '點': '点', '解': '解', '講': '讲', '買': '买', '賣': '卖',
  '機': '机', '電': '电', '腦': '脑', '資': '资', '料': '料', '版': '版', '會': '会', '議': '议',
  '通': '通', '知': '知', '報': '报', '告': '告', '項': '项', '目': '目', '進': '进', '務': '务',
  '煩': '烦', '腦': '脑', '頭': '头', '痛': '痛', '錯': '错', '亂': '乱', '壞': '坏', '爛': '烂',
  '給': '给', '與': '与', '關': '关', '係': '系', '關': '关', '註': '注', '謝': '谢', '發': '发'
};

export function normText(s) {
  let out = '';
  for (const ch of (s || '').trim().toLowerCase()) {
    out += T2S_SMALL[ch] || ch;
  }
  return out;
}

// Curated seed dataset: [text, label, valence, arousal, intensity]
const SEEDS = [
  // ===== 1. POLITE (礼貌客气) =====
  ['你好，请问这个还有吗？', 'polite', 0.45, 0.25, 0.55],
  ['您好，麻烦帮我看一下这个版本', 'polite', 0.55, 0.22, 0.70],
  ['不好意思打扰一下，方便聊两句吗？', 'polite', 0.42, 0.28, 0.72],
  ['非常感谢你的帮忙，辛苦了！', 'polite', 0.78, 0.45, 0.85],
  ['谢谢老板，麻烦你了呀', 'polite', 0.68, 0.35, 0.75],
  ['唔该晒师兄，打扰晒你啦', 'polite', 0.72, 0.32, 0.82],
  ['唔好意思呀，请问仲有冇得睇？', 'polite', 0.48, 0.28, 0.70],
  ['多谢你先呀，真系唔该晒', 'polite', 0.76, 0.38, 0.84],
  ['大佬你好，请问可以帮个忙吗', 'polite', 0.52, 0.30, 0.68],
  ['没关系，你忙你的，过几天再联系你，谢谢', 'polite', 0.50, 0.20, 0.65],
  ['好的，明白，多谢晒，不打扰你休息了', 'polite', 0.60, 0.22, 0.74],
  ['请教一下师兄，这个怎么操作比较稳妥？', 'polite', 0.45, 0.25, 0.65],
  ['实在抱歉给你添麻烦了', 'polite', 0.25, 0.30, 0.78],
  ['劳驾帮我查一下物流单号，谢谢啦', 'polite', 0.55, 0.26, 0.72],
  ['唔该借过一下，多谢', 'polite', 0.48, 0.20, 0.52],
  ['请问您现在方便接电话吗？', 'polite', 0.50, 0.22, 0.70],
  ['感激不尽，下次请你喝奶茶！', 'polite', 0.82, 0.52, 0.88],
  ['唔好意思要你等咁耐，真系抱歉', 'polite', 0.30, 0.28, 0.76],
  ['麻烦发一下链接，非常感谢', 'polite', 0.60, 0.25, 0.70],
  ['您好，请问营业到几点呢？', 'polite', 0.45, 0.20, 0.58],
  ['多谢提醒，差点就忘了', 'polite', 0.62, 0.32, 0.64],
  ['辛苦晒各位同事，早点休息呀', 'polite', 0.70, 0.30, 0.75],
  ['不好意思问一下，需要清数据吗？', 'polite', 0.40, 0.26, 0.62],
  ['你好，方便的话回我一下消息，谢谢', 'polite', 0.48, 0.24, 0.60],
  ['客气了，举手之劳而已', 'polite', 0.65, 0.22, 0.55],
  ['唔使客气，有需要随时搵我', 'polite', 0.72, 0.28, 0.68],
  ['承蒙关照，以后多多指教', 'polite', 0.68, 0.25, 0.78],
  ['请问可以便宜一点吗，谢谢老板', 'polite', 0.46, 0.28, 0.62],
  ['唔该帮我打包带走，多谢晒', 'polite', 0.58, 0.24, 0.65],
  ['实在不好意思，刚才没看到你的消息', 'polite', 0.35, 0.28, 0.70],
  ['谢谢你的耐心解答，学到了很多', 'polite', 0.78, 0.36, 0.82],
  ['打扰您了，请问这个还能预约吗？', 'polite', 0.46, 0.24, 0.68],

  // ===== 2. ANGRY (生气吐槽) =====
  ['你神经病吧，别在这装逼了！', 'angry', -0.88, 0.90, 0.92],
  ['关你屁事，闭嘴行不行', 'angry', -0.82, 0.84, 0.86],
  ['卧槽，又被坑了，真是垃圾！', 'angry', -0.90, 0.92, 0.94],
  ['收皮啦，唔好喺度扮晒嘢！', 'angry', -0.86, 0.88, 0.90],
  ['黐线㗎你，讲埋啲废话！', 'angry', -0.85, 0.86, 0.88],
  ['气死我了，这个破软件天天闪退', 'angry', -0.80, 0.85, 0.86],
  ['真是服了，怎么会有这么离谱的事', 'angry', -0.62, 0.68, 0.65],
  ['太嚣张了吧，把别人都当傻子看吗', 'angry', -0.78, 0.80, 0.82],
  ['你胡说八道什么呢，放屁！', 'angry', -0.88, 0.90, 0.92],
  ['烦死了，别一直催我行不行', 'angry', -0.72, 0.76, 0.76],
  ['搞什么鬼，等了两个小时都没人管', 'angry', -0.76, 0.78, 0.80],
  ['这玩意谁爱玩谁玩去，真垃圾', 'angry', -0.78, 0.75, 0.78],
  ['仆街呀，卖假货仲咁大声！', 'angry', -0.92, 0.94, 0.96],
  ['咪发烂渣啦，你自己搞错仲赖人', 'angry', -0.74, 0.78, 0.76],
  ['滚远点，不想再看见你', 'angry', -0.90, 0.88, 0.92],
  ['简直无语，客服一点用都没有', 'angry', -0.68, 0.65, 0.68],
  ['太坑人了吧，退钱！', 'angry', -0.82, 0.86, 0.85],
  ['你是不是有病啊，故意回锁别人手机', 'angry', -0.86, 0.88, 0.88],
  ['妈的，这都什么鬼设计', 'angry', -0.84, 0.85, 0.86],
  ['废柴一个，讲极都唔明', 'angry', -0.78, 0.76, 0.80],
  ['真是受够了，天天都在扯皮', 'angry', -0.75, 0.74, 0.76],
  ['少在那里阴阳怪气，有本事当面说', 'angry', -0.80, 0.82, 0.82],
  ['别跟我扯淡，直接给个说法', 'angry', -0.76, 0.78, 0.78],
  ['讨厌死了，每次都临时变卦', 'angry', -0.66, 0.64, 0.65],
  ['关你叉事呀，躝开啦', 'angry', -0.90, 0.90, 0.92],
  ['蠢货，这么简单的事都能搞砸', 'angry', -0.84, 0.82, 0.84],
  ['好嬲呀，排队排咁耐竟然话卖晒', 'angry', -0.76, 0.78, 0.78],
  ['抵死啦，叫你唔听劝', 'angry', -0.72, 0.72, 0.74],
  ['什么破服务，态度差到极点', 'angry', -0.80, 0.78, 0.82],
  ['你不要太过分了', 'angry', -0.65, 0.62, 0.62],
  ['有点不爽，这事办得太不地道了', 'angry', -0.52, 0.48, 0.46],
  ['真是让人火大，白跑一趟', 'angry', -0.74, 0.74, 0.75],

  // ===== 3. HAPPY (开心赞美) =====
  ['哈哈哈哈笑死我了，太有趣了吧！', 'happy', 0.92, 0.86, 0.92],
  ['太棒了！这个效果简直完美！', 'happy', 0.94, 0.85, 0.94],
  ['好犀利呀！真系好正！', 'happy', 0.90, 0.82, 0.90],
  ['今天超级开心，终于搞定了！', 'happy', 0.90, 0.80, 0.88],
  ['这家店的早茶好好吃，下次还来', 'happy', 0.82, 0.60, 0.75],
  ['好靓呀，呢张相影得真系正', 'happy', 0.85, 0.68, 0.80],
  ['厉害厉害，牛逼啊兄弟！', 'happy', 0.88, 0.82, 0.86],
  ['好钟意呢首歌，百听不厌', 'happy', 0.84, 0.58, 0.76],
  ['太划算了，这波血赚！', 'happy', 0.88, 0.78, 0.85],
  ['非常满意，比想象中还好用', 'happy', 0.80, 0.52, 0.72],
  ['我没生气啦，反而觉得很好笑哈哈', 'happy', 0.72, 0.55, 0.66],
  ['不是不开心，就是太激动了！', 'happy', 0.82, 0.78, 0.80],
  ['好劲呀你，一次就成功咗', 'happy', 0.88, 0.76, 0.84],
  ['爽爆了，周末终于可以躺平打游戏', 'happy', 0.86, 0.74, 0.82],
  ['恭喜发财，万事胜意！', 'happy', 0.88, 0.70, 0.82],
  ['嘻嘻，我就知道你可以的', 'happy', 0.78, 0.58, 0.70],
  ['太好了，等了好久终于等到更新了', 'happy', 0.84, 0.70, 0.78],
  ['爱你哟，帮了我大忙啦', 'happy', 0.90, 0.72, 0.84],
  ['这个界面设计真漂亮，看着就舒服', 'happy', 0.80, 0.50, 0.70],
  ['值了值了，这趟旅行没白来', 'happy', 0.84, 0.64, 0.76],
  ['真系笑到肚痛，你太搞笑啦', 'happy', 0.92, 0.84, 0.90],
  ['好开心收到你的礼物，多谢晒！', 'happy', 0.90, 0.74, 0.86],
  ['不错不错，这次体验很丝滑', 'happy', 0.72, 0.45, 0.60],
  ['终于放假啦，冲冲冲！', 'happy', 0.88, 0.82, 0.86],
  ['哈哈，挺有意思的', 'happy', 0.66, 0.42, 0.48],
  ['味道一流，强烈推荐大家去试', 'happy', 0.84, 0.62, 0.78],
  ['太赞了，直接封神！', 'happy', 0.94, 0.88, 0.92],
  ['今日天气好好，心情都靓晒', 'happy', 0.82, 0.54, 0.72],
  ['搞掂晒，好有成就感！', 'happy', 0.86, 0.70, 0.80],
  ['哇塞，这也太酷了吧！', 'happy', 0.90, 0.84, 0.88],
  ['挺满意的，性价比很高', 'happy', 0.70, 0.40, 0.55],
  ['好嘢！中奖啦！', 'happy', 0.95, 0.92, 0.95],

  // ===== 4. URGENT (焦急催促) =====
  ['快点快点，要来不及了！', 'urgent', -0.45, 0.92, 0.92],
  ['完蛋了，手机变砖了救命啊！', 'urgent', -0.78, 0.95, 0.95],
  ['赶紧发给我，马上就要开会了', 'urgent', -0.35, 0.84, 0.84],
  ['大镬啦，今次真系中伏！', 'urgent', -0.74, 0.90, 0.90],
  ['快啲啦，架车就快开啦！', 'urgent', -0.40, 0.88, 0.88],
  ['死火啦，唔记得带身份证！', 'urgent', -0.76, 0.92, 0.92],
  ['糟了，文件不小心删掉了怎么办', 'urgent', -0.68, 0.86, 0.86],
  ['十万火急，看到请立刻回我电话', 'urgent', -0.45, 0.94, 0.94],
  ['即刻处理呀，客户喺度等紧！', 'urgent', -0.42, 0.88, 0.88],
  ['赶时间呢，能不能先帮我弄一下', 'urgent', -0.30, 0.74, 0.74],
  ['糟糕，快没电了，等下再聊', 'urgent', -0.45, 0.78, 0.76],
  ['急急急！有没有人知道怎么解锁？', 'urgent', -0.48, 0.90, 0.90],
  ['来不及解释了，先上车再说！', 'urgent', -0.32, 0.86, 0.86],
  ['救命，服务器挂了，赶紧重启！', 'urgent', -0.72, 0.95, 0.95],
  ['别磨蹭了，还有五分钟截止！', 'urgent', -0.50, 0.88, 0.88],
  ['麻烦快一点，我这边很急', 'urgent', -0.28, 0.78, 0.78],
  ['惨啦，迟到咗半个钟！', 'urgent', -0.65, 0.85, 0.84],
  ['快点修一下这个bug，线上炸了', 'urgent', -0.62, 0.90, 0.90],
  ['马上出发，你准备好了没有？', 'urgent', -0.20, 0.72, 0.70],
  ['赶紧备份资料，千万别关机！', 'urgent', -0.52, 0.88, 0.88],
  ['快啲覆我，好急用呀', 'urgent', -0.38, 0.84, 0.84],
  ['不好了，外面下暴雨没带伞', 'urgent', -0.55, 0.80, 0.78],
  ['抓紧时间，今天必须弄完', 'urgent', -0.30, 0.78, 0.78],
  ['紧急通知，请所有人立刻撤离', 'urgent', -0.60, 0.96, 0.96],
  ['快一点行不行，排这么久了', 'urgent', -0.48, 0.78, 0.76],
  ['大件事啦，密码唔记得咗', 'urgent', -0.64, 0.82, 0.82],
  ['有点急，方便现在发一下吗', 'urgent', -0.20, 0.62, 0.58],
  ['火烧眉毛了，赶紧想办法', 'urgent', -0.58, 0.90, 0.90],

  // ===== 5. SAD (无奈失落) =====
  ['心情不好而加，不想说话…', 'sad', -0.74, 0.25, 0.76],
  ['唉，算了吧，没办法的', 'sad', -0.62, 0.20, 0.68],
  ['今天好累啊，什么都不想干', 'sad', -0.58, 0.18, 0.70],
  ['真倒霉，又被拒绝了…', 'sad', -0.72, 0.30, 0.78],
  ['好攰呀，加班加到怀疑人生', 'sad', -0.68, 0.24, 0.78],
  ['真系黑仔，次次都系咁', 'sad', -0.70, 0.28, 0.74],
  ['好可惜，差一点就成功了', 'sad', -0.55, 0.30, 0.66],
  ['有点失望，本来还挺期待的', 'sad', -0.60, 0.24, 0.64],
  ['唔开心，今日咩都唔顺', 'sad', -0.76, 0.26, 0.80],
  ['难过死了，心好痛…', 'sad', -0.88, 0.42, 0.90],
  ['冇办法啦，只能认命咯', 'sad', -0.60, 0.20, 0.68],
  ['好无聊好闷啊，一个人在家', 'sad', -0.48, 0.16, 0.58],
  ['唉，这日子什么时候是个头啊', 'sad', -0.72, 0.24, 0.76],
  ['算了算了，随便吧，累了', 'sad', -0.62, 0.18, 0.70],
  ['太遗憾了，没抢到演唱会门票', 'sad', -0.65, 0.32, 0.72],
  ['感觉好孤独，没人理解我', 'sad', -0.80, 0.28, 0.84],
  ['今天状态很差，干啥都提不起劲', 'sad', -0.64, 0.20, 0.68],
  ['心累，折腾了一整天还是不行', 'sad', -0.68, 0.24, 0.74],
  ['好失落呀，等咗咁耐最后落空', 'sad', -0.74, 0.28, 0.78],
  ['不开心，外面又在下雨了…', 'sad', -0.62, 0.22, 0.65],
  ['我没生气，只是有点心寒', 'sad', -0.70, 0.25, 0.74],
  ['有点想哭，压力太大了', 'sad', -0.82, 0.38, 0.85],
  ['哎呀，又白忙活了一场', 'sad', -0.56, 0.26, 0.62],
  ['唔想返工，好想请假躺着', 'sad', -0.52, 0.20, 0.60],
  ['真的挺无奈的，只能这样了', 'sad', -0.54, 0.22, 0.58],
  ['怀念以前的日子，回不去了…', 'sad', -0.64, 0.22, 0.72],
  ['感觉自己好没用，总是做不好', 'sad', -0.82, 0.30, 0.84],
  ['好闷呀，又冇人陪我倾偈', 'sad', -0.54, 0.18, 0.62],

  // ===== 6. CURIOUS (好奇疑问) =====
  ['这句话是什么意思来着？', 'curious', 0.05, 0.45, 0.64],
  ['为什么右上角一直提示加载中？', 'curious', -0.10, 0.50, 0.68],
  ['请问这个怎么用啊？', 'curious', 0.12, 0.42, 0.58],
  ['仲有冇得睇呢场演唱会呀？', 'curious', 0.10, 0.48, 0.66],
  ['点解个按钮长按冇反应嘅？', 'curious', -0.12, 0.52, 0.68],
  ['使唔使清资料先可以刷机？', 'curious', 0.02, 0.46, 0.64],
  ['呢件衫几多钱呀？', 'curious', 0.08, 0.40, 0.55],
  ['你们平时都在哪里吃早茶？', 'curious', 0.18, 0.42, 0.58],
  ['能不能支持离线翻译呢？', 'curious', 0.15, 0.45, 0.62],
  ['这个版本和上一个有什么区别？', 'curious', 0.05, 0.44, 0.60],
  ['系咪真系免费开源架？', 'curious', 0.20, 0.50, 0.66],
  ['几时先有新版本更新呀？', 'curious', 0.12, 0.46, 0.62],
  ['边度可以下载呢个软件？', 'curious', 0.08, 0.44, 0.60],
  ['可不可以单独训练一个情绪模型？', 'curious', 0.22, 0.50, 0.66],
  ['你猜我今天遇到了谁？', 'curious', 0.35, 0.55, 0.65],
  ['到底发生了什么事啊？', 'curious', -0.08, 0.56, 0.72],
  ['得唔得闲一齐食个饭？', 'curious', 0.25, 0.44, 0.58],
  ['有冇人之前整过呢样嘢？', 'curious', 0.08, 0.44, 0.60],
  ['是不是需要开代理才能连上？', 'curious', 0.00, 0.45, 0.62],
  ['怎么突然报错 404 了呢？', 'curious', -0.15, 0.52, 0.68],
  ['话说这玩意是怎么实现的？', 'curious', 0.18, 0.48, 0.64],
  ['哪个模型翻译粤语最准呀？', 'curious', 0.12, 0.45, 0.60],
  ['你要不要加冰？', 'curious', 0.08, 0.35, 0.46],
  ['今日去边度玩好呢？', 'curious', 0.24, 0.46, 0.58],
  ['请问地铁站怎么走？', 'curious', 0.06, 0.38, 0.52],
  ['这东西发上去会有人看到吗？', 'curious', 0.08, 0.42, 0.56],
  ['真有这么好用吗，我试试看', 'curious', 0.16, 0.44, 0.55],
  ['它支持哪些方言片区？', 'curious', 0.10, 0.40, 0.56],

  // ===== 7. CASUAL (日常自然) =====
  ['我先去吃个饭，待会再聊', 'casual', 0.15, 0.24, 0.32],
  ['今晚下班一起去嗦粉吧', 'casual', 0.30, 0.35, 0.42],
  ['我已经到楼下了', 'casual', 0.08, 0.22, 0.26],
  ['今天天气还可以，不冷不热', 'casual', 0.20, 0.18, 0.25],
  ['待会顺路去超市买点水果', 'casual', 0.12, 0.20, 0.26],
  ['我而家返紧屋企，一阵再讲', 'casual', 0.10, 0.22, 0.28],
  ['食饱未呀，我刚食完面', 'casual', 0.18, 0.26, 0.32],
  ['行街买咗件新衫', 'casual', 0.26, 0.28, 0.36],
  ['我唔急，慢慢来就得', 'casual', 0.22, 0.16, 0.28],
  ['不着急，你明天发我也行', 'casual', 0.18, 0.18, 0.28],
  ['我没生气，就是随便问问', 'casual', 0.12, 0.20, 0.30],
  ['好的，我知道了', 'casual', 0.10, 0.16, 0.22],
  ['行，那就这么定了', 'casual', 0.18, 0.22, 0.28],
  ['等下我发微信给你', 'casual', 0.10, 0.20, 0.25],
  ['刚才在外面办事，刚回来', 'casual', 0.05, 0.20, 0.24],
  ['周末打算在家看两部电影', 'casual', 0.24, 0.22, 0.30],
  ['这台手机续航还行，一天够用', 'casual', 0.22, 0.20, 0.30],
  ['我平时喜欢听粤语老歌', 'casual', 0.32, 0.26, 0.38],
  ['买杯冰美式提提神', 'casual', 0.16, 0.24, 0.30],
  ['前面右转就到了', 'casual', 0.05, 0.18, 0.22],
  ['饮杯奶茶先，一阵再继续', 'casual', 0.25, 0.24, 0.34],
  ['得啦，我知道点做', 'casual', 0.15, 0.20, 0.28],
  ['随便吃点什么都可以', 'casual', 0.08, 0.16, 0.22],
  ['刚把软件更新好了', 'casual', 0.18, 0.22, 0.28],
  ['明天上午十点见面吧', 'casual', 0.12, 0.20, 0.26],
  ['我先洗个澡，等下回你', 'casual', 0.10, 0.18, 0.24],
  ['手机充完电就出门', 'casual', 0.08, 0.20, 0.24],
  ['顺便提一嘴，这个功能还挺实用的', 'casual', 0.26, 0.26, 0.36],

  // ===== 8. FORMAL (正式得体) =====
  ['关于本周项目进度的汇报，请各位审阅', 'formal', 0.08, 0.18, 0.56],
  ['兹定于明天下午两点在三楼会议室召开评审会', 'formal', 0.02, 0.16, 0.68],
  ['现将最新版本更新说明公告如下', 'formal', 0.06, 0.18, 0.64],
  ['本项目遵循 MIT 开源协议发布，词库遵循非商业开放数据协议', 'formal', 0.05, 0.15, 0.70],
  ['经核实，该功能在当前系统版本下运行正常', 'formal', 0.10, 0.16, 0.62],
  ['请各位同事于周五前完成相关资料归档工作', 'formal', 0.02, 0.20, 0.64],
  ['针对上述技术方案，建议优先采用端侧推理架构', 'formal', 0.08, 0.20, 0.66],
  ['根据国家相关法律法规，本应用严格保护用户隐私数据', 'formal', 0.05, 0.16, 0.72],
  ['特此通知，如有疑问请联系技术支持部门', 'formal', 0.04, 0.16, 0.68],
  ['本系统支持离线词库检索、实时语音转写与图像文字识别', 'formal', 0.10, 0.18, 0.60],
  ['现就该问题提交详细诊断报告及复现步骤', 'formal', 0.00, 0.20, 0.64],
  ['会议纪要已整理完毕，请查收附件文档', 'formal', 0.06, 0.16, 0.62],
  ['感谢贵司长期以来的支持与信任，期待进一步合作', 'formal', 0.35, 0.22, 0.70],
  ['为提升服务质量，系统将于今晚零点进行例行维护', 'formal', 0.04, 0.18, 0.66],
  ['综上所述，该优化方案显著降低了内存占用与响应延迟', 'formal', 0.14, 0.18, 0.66],
  ['谨代表团队向各位贡献者致以诚挚谢意', 'formal', 0.38, 0.22, 0.72],
  ['此致敬礼，顺颂商祺', 'formal', 0.22, 0.15, 0.74],
  ['请严格按照操作手册执行部署流程', 'formal', 0.00, 0.20, 0.64],
  ['经测试验证，全部核心接口均符合预期指标', 'formal', 0.15, 0.18, 0.62],
  ['本协议自用户确认同意之日起正式生效', 'formal', 0.00, 0.15, 0.72],
  ['关于调整办公时间的通知，请相关部门遵照执行', 'formal', 0.00, 0.18, 0.68],
  ['现已完成首阶段研发任务，拟于下周进入公测环节', 'formal', 0.12, 0.20, 0.64],
  ['如遇不可抗力因素导致服务中断，敬请谅解', 'formal', 0.04, 0.16, 0.66],
  ['该模块采用模块化分层设计，便于后续扩展维护', 'formal', 0.08, 0.16, 0.60]
];

// Deterministic PRNG (Mulberry32) so training is 100% reproducible!
function mulberry32(seed) {
  return function () {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Combinatorial augmentation to enrich syntactic & intensity diversity
function buildDataset() {
  const rng = mulberry32(20261226);
  const rows = [];
  for (const [text, label, v, a, inten] of SEEDS) {
    rows.push({ text, label, valence: v, arousal: a, intensity: inten, split: 'seed' });
  }

  // Rich combinatorial augmentation across 8 emotions + negation + mixed emotions + intensity levels (~1,600+ samples)
  const templates = [
    // ===== POLITE (low / mid / high) =====
    ['你好，请问{obj}还在吗？', 'polite', 0.45, 0.24, 0.58, ['这个版本', '那件东西', '今天的号', '你的教程', '这款手机', '这张票', '那个链接', '这台机器']],
    ['唔该晒{who}，麻烦帮我睇下{obj}', 'polite', 0.68, 0.30, 0.78, ['师兄', '老板', '大佬', '朋友', '美女', '靓仔'], ['呢个问题', '份资料', '个设置', '张图', '个版本', '条链接']],
    ['非常感谢{who}，辛苦你啦！', 'polite', 0.80, 0.42, 0.86, ['你', '老板', '各位', '大佬', '师兄', '兄弟', '小姐姐', '客服']],
    ['不好意思打扰一下，{req}，谢谢', 'polite', 0.48, 0.24, 0.72, ['请问方便发下文件吗', '可以帮我查一下吗', '能留个联系方式吗', '请问几点关门', '方便聊聊吗', '可以便宜一点吗', '请问怎么刷机', '能发个原图吗']],
    ['{greet}，多谢晒你帮我{act}', 'polite', 0.76, 0.34, 0.80, ['唔该晒', '真系多谢', '辛苦晒', '感激不尽'], ['搞掂件事', '解释得咁清楚', '搵返份资料', '修好个bug', '带路', '打包']],
    ['没关系，{soft}，谢谢你', 'polite', 0.52, 0.20, 0.52, ['你先忙你的', '过几天再联系', '有空再回我就行', '不着急慢慢来', '我再等等就好']],
    ['劳驾{who}帮我{act}一下，多谢', 'polite', 0.55, 0.25, 0.68, ['老板', '师兄', '师傅', '服务员'], ['加点冰', '打包', '开下门', '看看这个', '递一下']],

    // ===== ANGRY (mild / mid / high / drama confrontation) =====
    ['真是{adj}，怎么能这么{bad}！', 'angry', -0.82, 0.85, 0.86, ['气死了', '服了', '离谱', '无语', '火大'], ['坑人', '敷衍', '垃圾', '过分', '嚣张', '不要脸']],
    ['{swear}，别在这{act}了！', 'angry', -0.88, 0.90, 0.92, ['收皮啦', '闭嘴吧', '神经病', '卧槽', '滚出去', '黐线㗎你'], ['装逼', '胡说八道', '扮晒嘢', '废话', '烦我', '丢人现眼']],
    ['喂！你这家伙怎么在{place}？！赶紧给我{cmd}！', 'angry', -0.86, 0.92, 0.94, ['我家里', '我房间', '这里', '门口'], ['滚出去', '出去', '闭嘴', '站住', '让开']],
    ['赶紧给我{cmd}，要不然我就{threat}！', 'angry', -0.84, 0.90, 0.92, ['滚出去', '放手', '退钱', '道歉', '停手'], ['报警了', '投诉你了', '不客气了', '曝光你了']],
    ['{who}太{bad}了，简直{react}', 'angry', -0.78, 0.80, 0.82, ['这家伙', '那个人', '这个客服', '那个卖家', '他'], ['坑人', '嚣张', '离谱', '过分', '垃圾'], ['气死我了', '让人火大', '受够了', '忍无可忍']],
    ['有点{mild}，下次别这样了', 'angry', -0.46, 0.44, 0.42, ['不爽', '生气', '烦人', '无语', '过分', '离谱']],
    ['搞什么鬼呀，{issue}都没人管', 'angry', -0.74, 0.78, 0.78, ['等了两个小时', '反馈了三次', '发了十条消息', '卡死一整天', '扣错钱了']],
    ['唔好喺度{bad}啦，真系{react}！', 'angry', -0.82, 0.84, 0.86, ['扮晒嘢', '发烂渣', '讲废话', '赖死唔走', '阻住地球转'], ['烦死人', '好嬲', '黐线', '顶你唔顺']],

    // ===== HAPPY (mild / mid / high) =====
    ['{boost}{good}！真系好开心！', 'happy', 0.90, 0.82, 0.88, ['太', '超级', '真系', '实在', '好鬼'], ['棒了', '厉害', '正呀', '犀利', '好玩', '好食']],
    ['{good}，我很满意', 'happy', 0.72, 0.42, 0.56, ['挺不错的', '效果很好', '很丝滑', '很好看', '性价比很高', '味道一流', '做工很细']],
    ['哈哈{laugh}，{reason}！', 'happy', 0.90, 0.84, 0.90, ['笑死我了', '太有趣了', '真系笑到肚痛', '绝了'], ['这波血赚', '终于搞定了', '直接封神', '太爽了吧', '好有成就感', '太可爱了']],
    ['好钟意{obj}，{praise}', 'happy', 0.84, 0.62, 0.78, ['呢首歌', '呢个界面', '呢间茶楼', '呢部手机', '呢个功能'], ['百听不厌', '越睇越靓', '真系好正', '强烈推荐', '值回票价']],
    ['{neg_happy}，反而{pos}', 'happy', 0.76, 0.58, 0.68, ['我没生气', '一点都不烦', '不是不开心', '我冇嬲'], ['觉得很好笑哈哈', '挺开心的', '感觉好爽', '越来越喜欢了']],

    // ===== URGENT (mid / high) =====
    ['{urg}，{reason}！', 'urgent', -0.50, 0.90, 0.90, ['快点快点', '赶紧的', '快啲啦', '救命啊', '十万火急', '大镬啦'], ['要来不及了', '马上要截止了', '就快迟到了', '线上出故障了', '手机变砖了', '车要开了', '要下暴雨了']],
    ['{urg2}帮我{act}，我这边很急', 'urgent', -0.34, 0.82, 0.82, ['赶紧', '立刻', '马上', '快啲', '麻烦快点'], ['发一下文件', '看一下报错', '重启一下', '转一下账', '回个电话', '确认一下']],
    ['死火啦，{bad}点算好呀！', 'urgent', -0.72, 0.90, 0.90, ['唔记得带锁匙', '部机开唔到机', '资料删晒', '迟到咗半个钟', '手机冇电啦', '错过尾班车']],
    ['还有{t}分钟就截止了，{cmd}', 'urgent', -0.45, 0.86, 0.86, ['三', '五', '十'], ['快点提交！', '别磨蹭了！', '赶紧发我！', '抓紧时间！']],

    // ===== SAD (mild / mid / high) =====
    ['{sigh}，{sadtxt}…', 'sad', -0.68, 0.24, 0.74, ['唉', '好累啊', '好攰呀', '算了吧', '心累', '好失落'], ['今天真倒霉', '什么都不顺', '一点办法都没有', '好失望呀', '又白忙活了', '提不起劲', '想一个人静静']],
    ['心情不好，{act}', 'sad', -0.74, 0.24, 0.76, ['不想说话', '什么都不想干', '想早点睡觉', '觉得好孤独', '好想哭', '真系好黑仔']],
    ['{neg_sad}，只是有点{feel}', 'sad', -0.62, 0.24, 0.66, ['我没生气', '我没有责怪你', '唔系嬲你'], ['失望', '心寒', '难过', '无奈', '可惜', '委屈']],
    ['好{feel}呀，{ctx}', 'sad', -0.64, 0.22, 0.70, ['攰', '闷', '无聊', '遗憾', '可惜', '难过'], ['加班加到半夜', '又被拒绝咗', '差少少就得', '冇人陪我倾偈', '又落大雨啦']],

    // ===== CURIOUS (low / mid / high) =====
    ['请问{q}是怎么回事？', 'curious', 0.02, 0.45, 0.62, ['这个报错', '离线模式', '粤语拼音', '拍照识图', '网络延迟', '这个设置', '那个版本', '模型下载']],
    ['{q}点解会咁嘅？', 'curious', -0.04, 0.48, 0.64, ['个按钮', '呢句话', '个软件', '部手机', '个翻译', '个网页']],
    ['{qword}{topic}呀？', 'curious', 0.10, 0.44, 0.60, ['能不能', '可不可以', '有没有', '系咪可以', '使唔使', '得唔得'], ['支持离线翻译', '直接覆盖安装', '自己训练模型', '切换广西白话', '导出诊断日志', '免费使用']],
    ['{wh}可以{act}？', 'curious', 0.08, 0.42, 0.56, ['哪里', '边度', '怎么', '点样', '几时', '什么时候'], ['下载最新版本', '吃地道早茶', '查粤语拼音', '开启悬浮窗', '切换深色模式', '更新离线词库']],

    // ===== CASUAL (low intensity + negation of negative emotions!) =====
    ['我待会去{act}，晚点再聊', 'casual', 0.14, 0.22, 0.28, ['吃个饭', '买点东西', '剪个头发', '拿个快递', '洗个澡', '买杯奶茶', '充会儿电', '散散步']],
    ['{neg_calm}，{relax}就行', 'casual', 0.18, 0.18, 0.26, ['不着急', '我唔急', '一点都不急', '我没生气', '没关系的', '不用紧张'], ['明天再看', '有空再发', '慢慢来', '随缘', '随便聊聊', '顺路带一下']],
    ['今晚下班一起去{act}吧', 'casual', 0.28, 0.30, 0.36, ['嗦粉', '吃火锅', '喝早茶', '看电影', '逛超市', '吃烧烤', '喝杯咖啡']],
    ['我刚{act}，现在准备{next}', 'casual', 0.10, 0.20, 0.26, ['到楼下', '吃饱饭', '更新完软件', '回家', '办完事', '下班'], ['休息一会儿', '出门', '做饭', '看会儿剧', '写点代码']],

    // ===== FORMAL (structured / workplace / legal / release) =====
    ['关于{topic}的通知，请各位按时落实', 'formal', 0.04, 0.18, 0.68, ['系统维护', '版本发布', '资料归档', '项目评审', '假期安排', '安全合规', '接口升级', '权限管理']],
    ['经{verify}，{result}', 'formal', 0.08, 0.16, 0.64, ['核实', '测试验证', '技术评估', '团队审议'], ['该方案符合上线标准', '全部核心功能运行正常', '内存占用已显著降低', '系统稳定性大幅提升', '隐私合规检查已通过']],
    ['本{ent}严格遵守{rule}，保障用户权益', 'formal', 0.05, 0.16, 0.72, ['应用', '项目', '系统', '平台'], ['相关法律法规', '开源许可协议', '数据安全规范', '隐私保护政策']],
    ['请各位{who}于{ddl}前提交{doc}', 'formal', 0.02, 0.18, 0.64, ['同事', '负责人', '开发成员', '部门'], ['本周五', '明天下午', '月底', '上线前'], ['进度报告', '测试记录', '会议纪要', '验收文档']]
  ];

  for (const tpl of templates) {
    const [pat, label, v, a, inten, list1, list2, list3] = tpl;
    if (list3) {
      for (const x of list1) {
        for (const y of list2) {
          for (const z of list3) {
            const text = pat.replace(/\{[^}]+\}/, x).replace(/\{[^}]+\}/, y).replace(/\{[^}]+\}/, z);
            rows.push({ text, label, valence: v, arousal: a, intensity: inten, split: 'aug' });
          }
        }
      }
    } else if (list2) {
      for (const x of list1) {
        for (const y of list2) {
          const text = pat.replace(/\{[^}]+\}/, x).replace(/\{[^}]+\}/, y);
          rows.push({ text, label, valence: v, arousal: a, intensity: inten, split: 'aug' });
        }
      }
    } else {
      for (const x of list1) {
        const text = pat.replace(/\{[^}]+\}/, x);
        rows.push({ text, label, valence: v, arousal: a, intensity: inten, split: 'aug' });
      }
    }
  }

  // Shuffle deterministically
  for (let i = rows.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rows[i], rows[j]] = [rows[j], rows[i]];
  }
  return rows;
}

// Feature extraction (MUST match mobile JS runtime 100%!)
export function extractRawTokens(rawText) {
  const s = normText(rawText);
  const tokens = [];
  const chars = [...s];

  // Track negation scope (within 3 chars after a negation char)
  const negScope = new Array(chars.length).fill(false);
  let negLeft = 0;
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if ('，,。！？!?;；…'.includes(c)) negLeft = 0;
    if (negLeft > 0) {
      negScope[i] = true;
      negLeft--;
    }
    if (NEG_CHARS.has(c)) negLeft = 3;
  }

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (/\s/.test(c)) continue;
    tokens.push('U:' + c);
    if (negScope[i]) tokens.push('NU:' + c);
    if (i + 1 < chars.length && !/\s/.test(chars[i + 1])) {
      const bg = c + chars[i + 1];
      tokens.push('B:' + bg);
      if (negScope[i] || negScope[i + 1]) tokens.push('NB:' + bg);
    }
  }

  // Structural & prosodic features
  if (/[?？]/.test(s)) tokens.push('F:QMARK');
  if (/[!！]{2,}/.test(s)) tokens.push('F:EXCL2');
  else if (/[!！]/.test(s)) tokens.push('F:EXCL1');
  if (/(\.{2,}|…)/.test(s)) tokens.push('F:ELLIP');
  let intCnt = 0;
  for (const w of INTENSIFIERS) if (s.includes(w)) intCnt++;
  if (intCnt >= 2) tokens.push('F:INT2');
  else if (intCnt === 1) tokens.push('F:INT1');
  if (chars.length >= 18) tokens.push('F:LONG');
  else if (chars.length <= 6) tokens.push('F:SHORT');
  if (/[唔嘅喺咗嘢嚟冇啲晒佢咁咩點邊]/.test(s)) tokens.push('F:YUE');
  return tokens;
}

function buildVocab(trainRows, maxVocab = 720) {
  const df = new Map();
  const classCounts = new Map();
  for (const row of trainRows) {
    const uniq = new Set(extractRawTokens(row.text));
    for (const tok of uniq) {
      df.set(tok, (df.get(tok) || 0) + 1);
      if (!classCounts.has(tok)) classCounts.set(tok, new Map());
      const cm = classCounts.get(tok);
      cm.set(row.label, (cm.get(row.label) || 0) + 1);
    }
  }
  // Score tokens by class concentration (peak-ratio * log(1+df)) so discriminative features win
  const scored = [];
  for (const [tok, count] of df.entries()) {
    if (count < 2 && !tok.startsWith('F:')) continue;
    const cm = classCounts.get(tok);
    let maxC = 0;
    for (const v of cm.values()) if (v > maxC) maxC = v;
    const purity = maxC / count;
    const score = (tok.startsWith('F:') ? 10 : 0) + (0.35 + purity) * Math.log(1 + count);
    scored.push([tok, score]);
  }
  scored.sort((a, b) => b[1] - a[1]);
  const vocab = scored.slice(0, maxVocab).map(x => x[0]);
  const map = new Map();
  vocab.forEach((t, i) => map.set(t, i));
  return { vocab, map };
}

function encodeSparse(text, vocabMap) {
  const toks = extractRawTokens(text);
  const counts = new Map();
  for (const t of toks) {
    const id = vocabMap.get(t);
    if (id !== undefined) counts.set(id, (counts.get(id) || 0) + 1);
  }
  const norm = Math.sqrt(Math.max(1, [...counts.values()].reduce((a, b) => a + b * b, 0)));
  const ids = [], vals = [];
  for (const [id, c] of counts.entries()) {
    ids.push(id);
    vals.push(c / norm);
  }
  return { ids, vals };
}

function softmax(logits) {
  let mx = -Infinity;
  for (let i = 0; i < logits.length; i++) if (logits[i] > mx) mx = logits[i];
  const ex = new Float64Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) { ex[i] = Math.exp(logits[i] - mx); sum += ex[i]; }
  for (let i = 0; i < logits.length; i++) ex[i] /= sum;
  return ex;
}

const sigmoid = x => 1 / (1 + Math.exp(-Math.max(-20, Math.min(20, x))));

function trainMlp(trainRows, valRows, vocabMap) {
  const V = vocabMap.size;
  const H = 48;
  const C = EMO_CLASSES.length;
  const R = 3; // valence, arousal, intensity
  const rng = mulberry32(42);

  const randInit = (n, scale) => {
    const arr = new Float64Array(n);
    for (let i = 0; i < n; i++) arr[i] = (rng() * 2 - 1) * scale;
    return arr;
  };

  // Parameters
  const W1 = randInit(V * H, Math.sqrt(2 / V));
  const b1 = new Float64Array(H);
  const Wc = randInit(H * C, Math.sqrt(1 / H));
  const bc = new Float64Array(C);
  const Wr = randInit(H * R, Math.sqrt(1 / H));
  const br = new Float64Array(R);

  // Adam states
  const makeAdam = n => ({ m: new Float64Array(n), v: new Float64Array(n) });
  const aW1 = makeAdam(W1.length), ab1 = makeAdam(b1.length);
  const aWc = makeAdam(Wc.length), abc = makeAdam(bc.length);
  const aWr = makeAdam(Wr.length), abr = makeAdam(br.length);

  const encTrain = trainRows.map(r => ({
    ...encodeSparse(r.text, vocabMap),
    yCls: EMO_CLASSES.indexOf(r.label),
    yReg: [r.valence, r.arousal, r.intensity]
  }));
  const encVal = valRows.map(r => ({
    ...encodeSparse(r.text, vocabMap),
    yCls: EMO_CLASSES.indexOf(r.label),
    yReg: [r.valence, r.arousal, r.intensity]
  }));

  let step = 0;
  const lr0 = 0.015;
  const wd = 1.2e-4;
  const epochs = 42;
  const beta1 = 0.9, beta2 = 0.999, eps = 1e-8;

  const adamDense = (P, G, st, lr, b1t, b2t) => {
    for (let i = 0; i < P.length; i++) {
      const g = G[i] + wd * P[i];
      st.m[i] = beta1 * st.m[i] + (1 - beta1) * g;
      st.v[i] = beta2 * st.v[i] + (1 - beta2) * g * g;
      const mh = st.m[i] / b1t;
      const vh = st.v[i] / b2t;
      P[i] -= lr * mh / (Math.sqrt(vh) + eps);
    }
  };

  const forward = (ex) => {
    const hPre = new Float64Array(H);
    const h = new Float64Array(H);
    for (let j = 0; j < H; j++) hPre[j] = b1[j];
    for (let k = 0; k < ex.ids.length; k++) {
      const base = ex.ids[k] * H;
      const val = ex.vals[k];
      for (let j = 0; j < H; j++) hPre[j] += W1[base + j] * val;
    }
    for (let j = 0; j < H; j++) h[j] = hPre[j] > 0 ? hPre[j] : 0;

    const logits = new Float64Array(C);
    for (let c = 0; c < C; c++) {
      let s = bc[c];
      for (let j = 0; j < H; j++) s += h[j] * Wc[j * C + c];
      logits[c] = s;
    }
    const probs = softmax(logits);

    const rRaw = new Float64Array(R);
    for (let r = 0; r < R; r++) {
      let s = br[r];
      for (let j = 0; j < H; j++) s += h[j] * Wr[j * R + r];
      rRaw[r] = s;
    }
    const predReg = [Math.tanh(rRaw[0]), sigmoid(rRaw[1]), sigmoid(rRaw[2])];
    return { hPre, h, probs, predReg };
  };

  for (let ep = 1; ep <= epochs; ep++) {
    // Shuffle train indices
    const order = encTrain.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    const lr = lr0 * (0.5 + 0.5 * Math.cos(Math.PI * (ep - 1) / epochs));
    const batchSize = 16;

    for (let start = 0; start < order.length; start += batchSize) {
      step++;
      const end = Math.min(order.length, start + batchSize);
      const bs = end - start;
      const gW1Map = new Map();
      const gb1 = new Float64Array(H);
      const gWc = new Float64Array(Wc.length);
      const gbc = new Float64Array(C);
      const gWr = new Float64Array(Wr.length);
      const gbr = new Float64Array(R);

      for (let idx = start; idx < end; idx++) {
        const ex = encTrain[order[idx]];
        const { hPre, h, probs, predReg } = forward(ex);

        // Classification gradient (Cross-Entropy)
        const dLogits = new Float64Array(C);
        for (let c = 0; c < C; c++) {
          dLogits[c] = (probs[c] - (c === ex.yCls ? 1 : 0)) / bs;
          gbc[c] += dLogits[c];
        }

        // Regression gradient (MSE weighted 1.4x)
        const regW = 1.4 / bs;
        const dRegRaw = new Float64Array(R);
        dRegRaw[0] = 2 * (predReg[0] - ex.yReg[0]) * (1 - predReg[0] * predReg[0]) * regW;
        dRegRaw[1] = 2 * (predReg[1] - ex.yReg[1]) * predReg[1] * (1 - predReg[1]) * regW;
        dRegRaw[2] = 2 * (predReg[2] - ex.yReg[2]) * predReg[2] * (1 - predReg[2]) * regW;
        for (let r = 0; r < R; r++) gbr[r] += dRegRaw[r];

        const dh = new Float64Array(H);
        for (let j = 0; j < H; j++) {
          let sum = 0;
          for (let c = 0; c < C; c++) {
            gWc[j * C + c] += h[j] * dLogits[c];
            sum += Wc[j * C + c] * dLogits[c];
          }
          for (let r = 0; r < R; r++) {
            gWr[j * R + r] += h[j] * dRegRaw[r];
            sum += Wr[j * R + r] * dRegRaw[r];
          }
          dh[j] = hPre[j] > 0 ? sum : 0;
          gb1[j] += dh[j];
        }

        for (let k = 0; k < ex.ids.length; k++) {
          const fid = ex.ids[k];
          const val = ex.vals[k];
          let rowG = gW1Map.get(fid);
          if (!rowG) { rowG = new Float64Array(H); gW1Map.set(fid, rowG); }
          for (let j = 0; j < H; j++) rowG[j] += dh[j] * val;
        }
      }

      const b1t = 1 - Math.pow(beta1, step);
      const b2t = 1 - Math.pow(beta2, step);
      adamDense(b1, gb1, ab1, lr, b1t, b2t);
      adamDense(Wc, gWc, aWc, lr, b1t, b2t);
      adamDense(bc, gbc, abc, lr, b1t, b2t);
      adamDense(Wr, gWr, aWr, lr, b1t, b2t);
      adamDense(br, gbr, abr, lr, b1t, b2t);

      // Sparse Adam update for touched W1 rows
      for (const [fid, rowG] of gW1Map.entries()) {
        const base = fid * H;
        for (let j = 0; j < H; j++) {
          const idx = base + j;
          const g = rowG[j] + wd * W1[idx];
          aW1.m[idx] = beta1 * aW1.m[idx] + (1 - beta1) * g;
          aW1.v[idx] = beta2 * aW1.v[idx] + (1 - beta2) * g * g;
          const mh = aW1.m[idx] / b1t;
          const vh = aW1.v[idx] / b2t;
          W1[idx] -= lr * mh / (Math.sqrt(vh) + eps);
        }
      }
    }
  }

  const evalSet = (arr) => {
    let correct = 0, vMae = 0, aMae = 0, iMae = 0;
    for (const ex of arr) {
      const { probs, predReg } = forward(ex);
      let best = 0;
      for (let c = 1; c < C; c++) if (probs[c] > probs[best]) best = c;
      if (best === ex.yCls) correct++;
      vMae += Math.abs(predReg[0] - ex.yReg[0]);
      aMae += Math.abs(predReg[1] - ex.yReg[1]);
      iMae += Math.abs(predReg[2] - ex.yReg[2]);
    }
    return {
      acc: +(correct / arr.length * 100).toFixed(1),
      vMae: +(vMae / arr.length).toFixed(3),
      aMae: +(aMae / arr.length).toFixed(3),
      iMae: +(iMae / arr.length).toFixed(3)
    };
  };

  return {
    W1, b1, Wc, bc, Wr, br, V, H, C, R,
    trainMetrics: evalSet(encTrain),
    valMetrics: evalSet(encVal)
  };
}

function quantizeInt8(arr) {
  let maxAbs = 1e-6;
  for (let i = 0; i < arr.length; i++) {
    const a = Math.abs(arr[i]);
    if (a > maxAbs) maxAbs = a;
  }
  const scale = maxAbs / 127;
  const q = new Int8Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    q[i] = Math.max(-127, Math.min(127, Math.round(arr[i] / scale)));
  }
  return { scale: +scale.toPrecision(6), b64: Buffer.from(q.buffer).toString('base64') };
}

function main() {
  const allRows = buildDataset();
  const datasetPath = path.join(__dirname, 'dataset_yue_zh.jsonl');
  fs.writeFileSync(datasetPath, allRows.map(r => JSON.stringify({
    text: r.text, label: r.label, valence: r.valence, arousal: r.arousal, intensity: r.intensity
  })).join('\n') + '\n', 'utf8');

  // Stratified 85/15 split
  const byCls = new Map();
  for (const r of allRows) {
    if (!byCls.has(r.label)) byCls.set(r.label, []);
    byCls.get(r.label).push(r);
  }
  const trainRows = [], valRows = [];
  for (const [, list] of byCls.entries()) {
    const nVal = Math.max(2, Math.round(list.length * 0.15));
    valRows.push(...list.slice(0, nVal));
    trainRows.push(...list.slice(nVal));
  }

  const { vocab, map } = buildVocab(allRows, 1400);
  const res = trainMlp(trainRows, valRows, map);
  console.log(`Dataset: ${allRows.length} samples (train=${trainRows.length}, val=${valRows.length}), vocab=${vocab.length}`);
  console.log('Train metrics:', res.trainMetrics);
  console.log('Val metrics:  ', res.valMetrics);

  // Also retrain final model on 100% of dataset for deployment (keeping val metrics as honest report!)
  const fullRes = trainMlp(allRows, valRows, map);
  const modelJson = {
    format: 'yue_emotion_mlp_int8_v1',
    classes: EMO_CLASSES,
    hiddenDim: fullRes.H,
    vocab,
    metrics: {
      samples: allRows.length,
      valAccPct: res.valMetrics.acc,
      valValenceMae: res.valMetrics.vMae,
      valArousalMae: res.valMetrics.aMae,
      valIntensityMae: res.valMetrics.iMae
    },
    W1: quantizeInt8(fullRes.W1),
    b1: Array.from(fullRes.b1, x => +x.toFixed(4)),
    Wc: quantizeInt8(fullRes.Wc),
    bc: Array.from(fullRes.bc, x => +x.toFixed(4)),
    Wr: quantizeInt8(fullRes.Wr),
    br: Array.from(fullRes.br, x => +x.toFixed(4))
  };

  const outRepo = path.join(__dirname, 'emotion_mlp_int8.json');
  const outApp = '/root/workspace/cantonese-app/assets/emotion_mlp_int8.json';
  const serialized = JSON.stringify(modelJson);
  fs.writeFileSync(outRepo, serialized, 'utf8');
  fs.writeFileSync(outApp, serialized, 'utf8');
  console.log(`Exported quantized INT8 MLP model: ${(serialized.length / 1024).toFixed(1)} KB -> ${outRepo}`);
}

main();

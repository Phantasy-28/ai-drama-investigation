/**
 * 证据清单 · 数据来源与说明 —— 纯数据
 * 来源：_analysis/html/_sources.html（footer#sources 全部内容）
 * URL、机构名、标题原样保留，不改写、不合并、不删条。
 *
 * 说明：原页脚写「共 40 条来源，其中 36 条附原文链接」，这是页面原有口径；
 * 页脚实际 <a> 链接为 38 条（含同题报道 / 时评 / 并列报道），此处不做换算。
 */

export const SOURCES_TITLE = '证据清单 · 数据来源与说明';

export const SOURCES_HINT = {
  html: '本页全部数据与政策来源集中在此汇总，正文不再重复标注；<b>机构名与标题均可点击</b>查看原文。',
  text: '本页全部数据与政策来源集中在此汇总，正文不再重复标注；机构名与标题均可点击查看原文。',
};

export const SOURCE_CATEGORIES = [
  {
    id: 'industry',
    title: '一、行业与市场数据',
    declaredCount: 13,
    items: [
      {
        id: 'ind-01',
        html:
          '<a href="https://news.gmw.cn/2026-05/02/content_38744882.htm" target="_blank" rel="noopener">中国网络视听协会《微短剧创作指引》（2026 年一季度）</a>：上线 12.8 万部、AI 短剧 12.2 万部、占比 95%+、抖音 3 月新增近 5 万部、日均 1300+ 部<span class="li-sub">同题报道：<a href="https://stcn.com/article/detail/3984018.html" target="_blank" rel="noopener">证券时报（2026 年抖音新增近 5 万部 AI 剧）</a></span>',
        text:
          '中国网络视听协会《微短剧创作指引》（2026 年一季度）：上线 12.8 万部、AI 短剧 12.2 万部、占比 95%+、抖音 3 月新增近 5 万部、日均 1300+ 部同题报道：证券时报（2026 年抖音新增近 5 万部 AI 剧）',
        links: [
          { label: '中国网络视听协会《微短剧创作指引》（2026 年一季度）', url: 'https://news.gmw.cn/2026-05/02/content_38744882.htm' },
          { label: '证券时报（2026 年抖音新增近 5 万部 AI 剧）', url: 'https://stcn.com/article/detail/3984018.html' },
        ],
      },
      {
        id: 'ind-02',
        html:
          '<a href="https://www.cnsa.cn/art/2024/11/6/art_1955_45923.html" target="_blank" rel="noopener">中国网络视听协会《中国微短剧行业发展白皮书(2024)》</a>（2024-11-06 发布）：截至 2024 年 6 月用户规模 5.76 亿；2024 年市场规模 504.4 亿元<span class="li-sub">发布报道：<a href="https://ent.people.com.cn/n1/2024/1107/c1012-40355851.html" target="_blank" rel="noopener">人民网文旅频道</a></span>',
        text:
          '中国网络视听协会《中国微短剧行业发展白皮书(2024)》（2024-11-06 发布）：截至 2024 年 6 月用户规模 5.76 亿；2024 年市场规模 504.4 亿元发布报道：人民网文旅频道',
        links: [
          { label: '中国网络视听协会《中国微短剧行业发展白皮书(2024)》', url: 'https://www.cnsa.cn/art/2024/11/6/art_1955_45923.html' },
          { label: '人民网文旅频道', url: 'https://ent.people.com.cn/n1/2024/1107/c1012-40355851.html' },
        ],
      },
      {
        id: 'ind-03',
        html:
          '<a href="https://tidenews.com.cn/news.html?id=3296642" target="_blank" rel="noopener">《中国微短剧行业发展白皮书(2025)》</a>（2025-11-11 发布）：2021 年 36.8 亿元；用户规模 6.96 亿',
        text: '《中国微短剧行业发展白皮书(2025)》（2025-11-11 发布）：2021 年 36.8 亿元；用户规模 6.96 亿',
        links: [
          { label: '《中国微短剧行业发展白皮书(2025)》', url: 'https://tidenews.com.cn/news.html?id=3296642' },
        ],
      },
      {
        id: 'ind-04',
        html:
          '<a href="https://cflac.org.cn/new_ys/wlwy/zp/202605/t20260511_1363294.html" target="_blank" rel="noopener">中国艺术报（2026-05-11）</a>：2023 年 374 亿元、2024 年 500 亿元、2025 年突破 1000 亿元，2025 年上线微短剧 3.3 万部（+50%）；横店演员 13.68 万人次（约为 2024 年 9 倍）',
        text:
          '中国艺术报（2026-05-11）：2023 年 374 亿元、2024 年 500 亿元、2025 年突破 1000 亿元，2025 年上线微短剧 3.3 万部（+50%）；横店演员 13.68 万人次（约为 2024 年 9 倍）',
        links: [
          { label: '中国艺术报（2026-05-11）', url: 'https://cflac.org.cn/new_ys/wlwy/zp/202605/t20260511_1363294.html' },
        ],
      },
      {
        id: 'ind-05',
        html:
          '<a href="https://finance.sina.com.cn/jjxw/2026-02-06/doc-inhkxcfv7796011.shtml" target="_blank" rel="noopener">DataEye 研究院（经济参考报 2026-02-06）</a>：2025 年微短剧/漫剧市场规模 1000 亿元，2026 年预计突破 1200 亿元',
        text:
          'DataEye 研究院（经济参考报 2026-02-06）：2025 年微短剧/漫剧市场规模 1000 亿元，2026 年预计突破 1200 亿元',
        links: [
          { label: 'DataEye 研究院（经济参考报 2026-02-06）', url: 'https://finance.sina.com.cn/jjxw/2026-02-06/doc-inhkxcfv7796011.shtml' },
        ],
      },
      {
        id: 'ind-06',
        html:
          '<a href="https://sc.cnr.cn/scpd/jdt/20260415/t20260415_527585815.shtml" target="_blank" rel="noopener">《中国网络视听发展研究报告(2026)》（央广网 2026-04-15）</a>：2025 年 12 月微短剧人均单日使用时长 129 分钟（+28.4%）',
        text:
          '《中国网络视听发展研究报告(2026)》（央广网 2026-04-15）：2025 年 12 月微短剧人均单日使用时长 129 分钟（+28.4%）',
        links: [
          { label: '《中国网络视听发展研究报告(2026)》（央广网 2026-04-15）', url: 'https://sc.cnr.cn/scpd/jdt/20260415/t20260415_527585815.shtml' },
        ],
      },
      {
        id: 'ind-07',
        html:
          '<a href="https://pdf.dfcfw.com/pdf/H3_AP202601211818183880_1.pdf" target="_blank" rel="noopener">DataEye《2025 年微短剧行业数据报告》</a>（2026-01-21 发布，统计区间 2025.1.1–12.31，抖音端原生口径）：题材 68 种；「逆袭」关联短剧 48,917 部、累计播放 7,389 亿断层第一；「乡村」4,412 部闯入 TOP20',
        text:
          'DataEye《2025 年微短剧行业数据报告》（2026-01-21 发布，统计区间 2025.1.1–12.31，抖音端原生口径）：题材 68 种；「逆袭」关联短剧 48,917 部、累计播放 7,389 亿断层第一；「乡村」4,412 部闯入 TOP20',
        links: [
          { label: 'DataEye《2025 年微短剧行业数据报告》', url: 'https://pdf.dfcfw.com/pdf/H3_AP202601211818183880_1.pdf' },
        ],
      },
      {
        id: 'ind-08',
        html:
          '<a href="https://www.iimedia.cn/c400/108129.html" target="_blank" rel="noopener">艾媒咨询《2025 年中国微短剧市场消费调查数据》</a>：59.62% 观众最希望「增加更多独家和高质量内容」；观看平台前三为抖音、番茄、快手',
        text:
          '艾媒咨询《2025 年中国微短剧市场消费调查数据》：59.62% 观众最希望「增加更多独家和高质量内容」；观看平台前三为抖音、番茄、快手',
        links: [
          { label: '艾媒咨询《2025 年中国微短剧市场消费调查数据》', url: 'https://www.iimedia.cn/c400/108129.html' },
        ],
      },
      {
        id: 'ind-09',
        html:
          '<a href="https://post.smzdm.com/p/ad7mnwvz/" target="_blank" rel="noopener">AI 微短剧年产量：2025 年约 6 万部 → 2026 年约 20 万部</a>（公开报道综合，转引新华社行业观察）',
        text: 'AI 微短剧年产量：2025 年约 6 万部 → 2026 年约 20 万部（公开报道综合，转引新华社行业观察）',
        links: [
          { label: 'AI 微短剧年产量：2025 年约 6 万部 → 2026 年约 20 万部', url: 'https://post.smzdm.com/p/ad7mnwvz/' },
        ],
      },
      {
        id: 'ind-10',
        html: '<b>国家电影局</b>：2024 年全国电影票房 425 亿元（用于与微短剧市场规模对标）',
        text: '国家电影局：2024 年全国电影票房 425 亿元（用于与微短剧市场规模对标）',
        links: [],
      },
      {
        id: 'ind-11',
        html:
          '<a href="https://finance.sina.com.cn/jjxw/2026-02-06/doc-inhkxcfv7796011.shtml" target="_blank" rel="noopener">北京大学国家发展研究院张丹丹团队就业测算（经济参考报 2026-02-06）</a>：2025 年直接就业约 69 万人，总体贡献超 200 万人；微短剧题材结构占比、人均单日使用时长变化亦引自该报告',
        text:
          '北京大学国家发展研究院张丹丹团队就业测算（经济参考报 2026-02-06）：2025 年直接就业约 69 万人，总体贡献超 200 万人；微短剧题材结构占比、人均单日使用时长变化亦引自该报告',
        links: [
          { label: '北京大学国家发展研究院张丹丹团队就业测算（经济参考报 2026-02-06）', url: 'https://finance.sina.com.cn/jjxw/2026-02-06/doc-inhkxcfv7796011.shtml' },
        ],
      },
    ],
  },
  {
    id: 'cases',
    title: '二、调查与个案数据',
    declaredCount: 12,
    items: [
      {
        id: 'case-01',
        html:
          '<b>七海案（被偷走的脸）</b>：<a href="https://news.qq.com/rain/a/20260404A06EJY00" target="_blank" rel="noopener">腾讯新闻《看丹观察》：模特照片被 AI 短剧《桃花簪》盗用</a>',
        text: '七海案（被偷走的脸）：腾讯新闻《看丹观察》：模特照片被 AI 短剧《桃花簪》盗用',
        links: [
          { label: '腾讯新闻《看丹观察》：模特照片被 AI 短剧《桃花簪》盗用', url: 'https://news.qq.com/rain/a/20260404A06EJY00' },
        ],
      },
      {
        id: 'case-02',
        html:
          '<b>数十位艺人遭 AI 换脸 / 融脸侵权</b>（含红果平台一期下架违规内容 1718 部）：<a href="https://news.qq.com/rain/a/20260420A080H300" target="_blank" rel="noopener">羊城晚报报道</a>',
        text: '数十位艺人遭 AI 换脸 / 融脸侵权（含红果平台一期下架违规内容 1718 部）：羊城晚报报道',
        links: [
          { label: '羊城晚报报道', url: 'https://news.qq.com/rain/a/20260420A080H300' },
        ],
      },
      {
        id: 'case-03',
        html:
          '<b>1.98 元克隆明星声音</b>：<a href="https://www.jwview.com/jingwei/html/m/07-03/677720.shtml" target="_blank" rel="noopener">中新网《民生调查局》</a>；艺人方态度见 <a href="https://wxb.xzdw.gov.cn/wlzl/202607/t20260703_681894.html" target="_blank" rel="noopener">虞书欣工作室声明</a>',
        text: '1.98 元克隆明星声音：中新网《民生调查局》；艺人方态度见 虞书欣工作室声明',
        links: [
          { label: '中新网《民生调查局》', url: 'https://www.jwview.com/jingwei/html/m/07-03/677720.shtml' },
          { label: '虞书欣工作室声明', url: 'https://wxb.xzdw.gov.cn/wlzl/202607/t20260703_681894.html' },
        ],
      },
      {
        id: 'case-04',
        html:
          '<b>素人肖像价格</b>（200–500 元 / 年、最低约百元）：<a href="https://www.bjnews.com.cn/detail/1789475236169008.html" target="_blank" rel="noopener">新京报《素人肖像授权价格调查》（2026-04）</a>',
        text: '素人肖像价格（200–500 元 / 年、最低约百元）：新京报《素人肖像授权价格调查》（2026-04）',
        links: [
          { label: '新京报《素人肖像授权价格调查》（2026-04）', url: 'https://www.bjnews.com.cn/detail/1789475236169008.html' },
        ],
      },
      {
        id: 'case-05',
        html:
          '<b>3 天卖出 7 次肖像权、收入近 2500 元</b>：<a href="https://m.sohu.com/a/1068538475_132336" target="_blank" rel="noopener">每日经济新闻</a>',
        text: '3 天卖出 7 次肖像权、收入近 2500 元：每日经济新闻',
        links: [
          { label: '每日经济新闻', url: 'https://m.sohu.com/a/1068538475_132336' },
        ],
      },
      {
        id: 'case-06',
        html:
          '<b>真人短剧 30–50 万元 / 20–30 天；AI 短剧 1.5–2 万元 / 7–14 天</b>：<a href="https://www.zzgx.gov.cn/mtgz/10191258.jhtml" target="_blank" rel="noopener">央广网：成本对比调查</a>',
        text: '真人短剧 30–50 万元 / 20–30 天；AI 短剧 1.5–2 万元 / 7–14 天：央广网：成本对比调查',
        links: [
          { label: '央广网：成本对比调查', url: 'https://www.zzgx.gov.cn/mtgz/10191258.jhtml' },
        ],
      },
      {
        id: 'case-07',
        html:
          '<b>完播率真人 40%+ vs AI 不足 15%、近六成观众倦怠</b>：<a href="https://www.peopleapp.com/rmharticle/30052910951" target="_blank" rel="noopener">人民日报客户端</a>',
        text: '完播率真人 40%+ vs AI 不足 15%、近六成观众倦怠：人民日报客户端',
        links: [
          { label: '人民日报客户端', url: 'https://www.peopleapp.com/rmharticle/30052910951' },
        ],
      },
      {
        id: 'case-08',
        html:
          '<b>短剧男主无戏可拍、返乡卖菜</b>：<a href="https://news.ycwb.com/ikimvkmtim/content_54197261.htm" target="_blank" rel="noopener">羊城晚报</a>',
        text: '短剧男主无戏可拍、返乡卖菜：羊城晚报',
        links: [
          { label: '羊城晚报', url: 'https://news.ycwb.com/ikimvkmtim/content_54197261.htm' },
        ],
      },
      {
        id: 'case-09',
        html:
          '<b>艺人「有限授权」先例（戚薇数字分身）</b>：<a href="https://www.sina.cn/news/detail/5341332505889816.html" target="_blank" rel="noopener">新浪娱乐</a>',
        text: '艺人「有限授权」先例（戚薇数字分身）：新浪娱乐',
        links: [
          { label: '新浪娱乐', url: 'https://www.sina.cn/news/detail/5341332505889816.html' },
        ],
      },
      {
        id: 'case-10',
        html:
          '<b>《将军！夫人她请旨和离了》洗稿《桃花马上请长缨》案</b>（宁波中院，判赔 25 万元、已生效）：<a href="http://news.china.com.cn/2025-10/22/content_118135545.shtml" target="_blank" rel="noopener">中新网报道（中国网转载）</a>、<a href="http://epaper.cnnb.com.cn/nbwb/pc/att/202510/22/d74b4292-06c6-400a-a2b7-6c31b97d9306.pdf" target="_blank" rel="noopener">宁波晚报《「偷偷」把小说改编成微短剧？法院判了》</a>',
        text:
          '《将军！夫人她请旨和离了》洗稿《桃花马上请长缨》案（宁波中院，判赔 25 万元、已生效）：中新网报道（中国网转载）、宁波晚报《「偷偷」把小说改编成微短剧？法院判了》',
        links: [
          { label: '中新网报道（中国网转载）', url: 'http://news.china.com.cn/2025-10/22/content_118135545.shtml' },
          { label: '宁波晚报《「偷偷」把小说改编成微短剧？法院判了》', url: 'http://epaper.cnnb.com.cn/nbwb/pc/att/202510/22/d74b4292-06c6-400a-a2b7-6c31b97d9306.pdf' },
        ],
      },
      {
        id: 'case-11',
        html:
          '<em>【团队采访与自有调研】</em>编剧李楠月薪 1 万→7 千的工资条；观众张阿姨的使用感受；素人肖像授权的合同陷阱与平台完播率、算法测款的观察',
        text: '【团队采访与自有调研】编剧李楠月薪 1 万→7 千的工资条；观众张阿姨的使用感受；素人肖像授权的合同陷阱与平台完播率、算法测款的观察',
        links: [],
      },
    ],
  },
  {
    id: 'policy',
    title: '三、政策与司法事件',
    declaredCount: 12,
    items: [
      {
        id: 'pol-01',
        html:
          '2023.3–12 清理低俗、同质化微短剧 35 万余集、2055 万余分钟：<a href="https://www.ce.cn/cysc/newmain/yc/jsxw/202406/17/t20240617_39039856.shtml" target="_blank" rel="noopener">中国经济网《备案新规实施 网络微短剧告别「野蛮生长」》</a>',
        text: '2023.3–12 清理低俗、同质化微短剧 35 万余集、2055 万余分钟：中国经济网《备案新规实施 网络微短剧告别「野蛮生长」》',
        links: [
          { label: '中国经济网《备案新规实施 网络微短剧告别「野蛮生长」》', url: 'https://www.ce.cn/cysc/newmain/yc/jsxw/202406/17/t20240617_39039856.shtml' },
        ],
      },
      {
        id: 'pol-02',
        html:
          '2024.6.1《关于微短剧备案最新工作提示》实施、分类分层审核：<a href="https://www.news.cn/ent/20240606/e6d890cac20643c0820cf2ed9a85dd18/c.html" target="_blank" rel="noopener">新华网《微短剧新规促「良币驱逐劣币」》</a>',
        text: '2024.6.1《关于微短剧备案最新工作提示》实施、分类分层审核：新华网《微短剧新规促「良币驱逐劣币」》',
        links: [
          { label: '新华网《微短剧新规促「良币驱逐劣币」》', url: 'https://www.news.cn/ent/20240606/e6d890cac20643c0820cf2ed9a85dd18/c.html' },
        ],
      },
      {
        id: 'pol-03',
        html:
          '2026.1.1 微短剧分层分类新标准施行（重点 300 万 / 普通 100 万元门槛）：<a href="https://www.jingjiribao.cn/static/detail.jsp?id=631161" target="_blank" rel="noopener">经济日报</a>',
        text: '2026.1.1 微短剧分层分类新标准施行（重点 300 万 / 普通 100 万元门槛）：经济日报',
        links: [
          { label: '经济日报', url: 'https://www.jingjiribao.cn/static/detail.jsp?id=631161' },
        ],
      },
      {
        id: 'pol-04',
        html:
          '2026.6.1 广电总局部署微短剧有害低俗内容和侵权盗版专项治理（为期 2 个月，集中治理涉儿童有害、软色情擦边、拜金炫富、畸形婚恋观、封建糟粕、暴力复仇、低俗片名、侵权盗版 8 个重点问题）：<a href="https://www.nrta.gov.cn/art/2026/6/3/art_114_73404.html" target="_blank" rel="noopener">国家广播电视总局（原文）</a><span class="li-sub">时评：<a href="http://www.legaldaily.com.cn/index/content/2026-06/07/content_9402853.html" target="_blank" rel="noopener">法治日报《靶向治理净化微短剧行业生态》（2026-06-07）</a>——提出微短剧是「新大众文艺的重要形态之一」</span>',
        text:
          '2026.6.1 广电总局部署微短剧有害低俗内容和侵权盗版专项治理（为期 2 个月，集中治理涉儿童有害、软色情擦边、拜金炫富、畸形婚恋观、封建糟粕、暴力复仇、低俗片名、侵权盗版 8 个重点问题）：国家广播电视总局（原文）时评：法治日报《靶向治理净化微短剧行业生态》（2026-06-07）——提出微短剧是「新大众文艺的重要形态之一」',
        links: [
          { label: '国家广播电视总局（原文）', url: 'https://www.nrta.gov.cn/art/2026/6/3/art_114_73404.html' },
          { label: '法治日报《靶向治理净化微短剧行业生态》（2026-06-07）', url: 'http://www.legaldaily.com.cn/index/content/2026-06/07/content_9402853.html' },
        ],
      },
      {
        id: 'pol-05',
        html:
          '2026.7.1 AI 微短剧分类分层标准施行（80 万以上或特殊题材按「重点」管）：<a href="https://news.cctv.com/2026/06/26/ARTIENiZ1cMOJy4Jdwfctm3U260625.shtml" target="_blank" rel="noopener">央视新闻（2026-06-25）</a>',
        text: '2026.7.1 AI 微短剧分类分层标准施行（80 万以上或特殊题材按「重点」管）：央视新闻（2026-06-25）',
        links: [
          { label: '央视新闻（2026-06-25）', url: 'https://news.cctv.com/2026/06/26/ARTIENiZ1cMOJy4Jdwfctm3U260625.shtml' },
        ],
      },
      {
        id: 'pol-06',
        html:
          '2026.9.1《微短剧发展管理办法》施行、AI 微短剧分层分类监管、须加提示标识：<a href="https://www.nrta.gov.cn/art/2026/7/31/art_113_73785.html" target="_blank" rel="noopener">国家广播电视总局令第 16 号（原文）</a>、<a href="https://www.news.cn/politics/20260731/f9760507db5c45d0a04196a2821be1aa/c.html" target="_blank" rel="noopener">新华社</a>、<a href="https://news.cnr.cn/native/gd/20260901/t20260901_527801215.shtml" target="_blank" rel="noopener">央广网（施行当日）</a>',
        text:
          '2026.9.1《微短剧发展管理办法》施行、AI 微短剧分层分类监管、须加提示标识：国家广播电视总局令第 16 号（原文）、新华社、央广网（施行当日）',
        links: [
          { label: '国家广播电视总局令第 16 号（原文）', url: 'https://www.nrta.gov.cn/art/2026/7/31/art_113_73785.html' },
          { label: '新华社', url: 'https://www.news.cn/politics/20260731/f9760507db5c45d0a04196a2821be1aa/c.html' },
          { label: '央广网（施行当日）', url: 'https://news.cnr.cn/native/gd/20260901/t20260901_527801215.shtml' },
        ],
      },
      {
        id: 'pol-07',
        html:
          '2025.10 宁波中院「镜像短剧」案：《将军！夫人她请旨和离了》洗稿小说《桃花马上请长缨》判赔 25 万元，确立「提取并再现独创性核心」的认定标准：<a href="http://news.china.com.cn/2025-10/22/content_118135545.shtml" target="_blank" rel="noopener">中新网</a>',
        text:
          '2025.10 宁波中院「镜像短剧」案：《将军！夫人她请旨和离了》洗稿小说《桃花马上请长缨》判赔 25 万元，确立「提取并再现独创性核心」的认定标准：中新网',
        links: [
          { label: '中新网', url: 'http://news.china.com.cn/2025-10/22/content_118135545.shtml' },
        ],
      },
      {
        id: 'pol-08',
        html:
          '2026.10 海南自贸港知产法院：短剧《王爷》洗稿小说《皇叔》案审结，详细阐释短剧改编「实质性相似」判定逻辑：<a href="https://www.chinanews.com.cn/sh/2026/10-13/10713793.shtml" target="_blank" rel="noopener">中国新闻网</a>',
        text:
          '2026.10 海南自贸港知产法院：短剧《王爷》洗稿小说《皇叔》案审结，详细阐释短剧改编「实质性相似」判定逻辑：中国新闻网',
        links: [
          { label: '中国新闻网', url: 'https://www.chinanews.com.cn/sh/2026/10-13/10713793.shtml' },
        ],
      },
      {
        id: 'pol-09',
        html:
          '2026.10 红果短剧《关于持续加强低质和同质化内容治理的公告》：集中处置低质、同质化微短剧 20,426 部，点名「换皮」「多人同脸」「跨剧撞脸」：<a href="https://finance.jrj.com.cn/2026/10/27151558885143.shtml" target="_blank" rel="noopener">金融界报道</a>',
        text:
          '2026.10 红果短剧《关于持续加强低质和同质化内容治理的公告》：集中处置低质、同质化微短剧 20,426 部，点名「换皮」「多人同脸」「跨剧撞脸」：金融界报道',
        links: [
          { label: '金融界报道', url: 'https://finance.jrj.com.cn/2026/10/27151558885143.shtml' },
        ],
      },
      {
        id: 'pol-10',
        html:
          '2026.3 北京互联网法院 AI 换脸肖像侵权案（制作方与播出方均担责）：<a href="https://news.qq.com/rain/a/20260320A08HVE00" target="_blank" rel="noopener">光明日报通报（光明网/腾讯新闻）</a>、<a href="https://www.bjnews.com.cn/detail/1774384614189764.html" target="_blank" rel="noopener">新京报《AI 换脸的「技术巧合」挡不住法律的铁面审视》</a>',
        text:
          '2026.3 北京互联网法院 AI 换脸肖像侵权案（制作方与播出方均担责）：光明日报通报（光明网/腾讯新闻）、新京报《AI 换脸的「技术巧合」挡不住法律的铁面审视》',
        links: [
          { label: '光明日报通报（光明网/腾讯新闻）', url: 'https://news.qq.com/rain/a/20260320A08HVE00' },
          { label: '新京报《AI 换脸的「技术巧合」挡不住法律的铁面审视》', url: 'https://www.bjnews.com.cn/detail/1774384614189764.html' },
        ],
      },
    ],
  },
  {
    id: 'supplement-industry',
    title: '四、补充：行业报告与市场观察',
    declaredCount: 5,
    items: [
      {
        id: 'sup-01',
        html:
          '<a href="https://www.sgpjbg.com.cn/baogao/1310721.html" target="_blank" rel="noopener">Holywater Tech 与 Owl &amp; Co《2026 微短剧行业现状报告：AI 生成与真人实拍微短剧受众洞察》</a>（三个皮匠报告收录）：报告原名 The State of Microdrama 2026，英文版 55 页；页面为摘要与下载入口，聚焦 AI 生成与真人实拍两类微短剧的受众洞察',
        text:
          'Holywater Tech 与 Owl & Co《2026 微短剧行业现状报告：AI 生成与真人实拍微短剧受众洞察》（三个皮匠报告收录）：报告原名 The State of Microdrama 2026，英文版 55 页；页面为摘要与下载入口，聚焦 AI 生成与真人实拍两类微短剧的受众洞察',
        links: [
          { label: 'Holywater Tech 与 Owl & Co《2026 微短剧行业现状报告：AI 生成与真人实拍微短剧受众洞察》', url: 'https://www.sgpjbg.com.cn/baogao/1310721.html' },
        ],
      },
      {
        id: 'sup-02',
        html:
          '<a href="https://www.chinanews.com.cn/cul/2026/03-27/10593599.shtml" target="_blank" rel="noopener">AI 短剧低成本撬动大流量，真人短剧的「寒冬」来了吗？</a>（央视网微信公众号，中新网转载 2026-03-27）：《斩仙台真人 AI 版》上线 6 天播放破亿、12 人团队 10 万元算力成本、制作约一个月；AI 仿真人短剧单集成本数千元、较同体量真人剧降 70%–80%，周期由约两个月缩至两周内；DataEye：1 月漫剧百强榜 AI 仿真人占比由 7% 升至 38%',
        text:
          'AI 短剧低成本撬动大流量，真人短剧的「寒冬」来了吗？（央视网微信公众号，中新网转载 2026-03-27）：《斩仙台真人 AI 版》上线 6 天播放破亿、12 人团队 10 万元算力成本、制作约一个月；AI 仿真人短剧单集成本数千元、较同体量真人剧降 70%–80%，周期由约两个月缩至两周内；DataEye：1 月漫剧百强榜 AI 仿真人占比由 7% 升至 38%',
        links: [
          { label: 'AI 短剧低成本撬动大流量，真人短剧的「寒冬」来了吗？（央视网微信公众号，中新网转载 2026-03-27）', url: 'https://www.chinanews.com.cn/cul/2026/03-27/10593599.shtml' },
        ],
      },
      {
        id: 'sup-03',
        html:
          '<a href="https://www.thepaper.cn/newsDetail_forward_32860560" target="_blank" rel="noopener">月薪最高 7 万+！Q1 AI 漫剧抢人潮：技术开发岗最高薪、1–3 年经验最吃香</a>（DataEye 研究院，澎湃号·湃客 2026-03-30）：梳理超 1000 条短剧 / 漫剧招聘信息，「熟练使用 1–2 种 AI 工具」出现 300+ 次；AI 漫剧、AI 仿真人岗位需求同比增长近七成，真人短剧岗位下降 18%',
        text:
          '月薪最高 7 万+！Q1 AI 漫剧抢人潮：技术开发岗最高薪、1–3 年经验最吃香（DataEye 研究院，澎湃号·湃客 2026-03-30）：梳理超 1000 条短剧 / 漫剧招聘信息，「熟练使用 1–2 种 AI 工具」出现 300+ 次；AI 漫剧、AI 仿真人岗位需求同比增长近七成，真人短剧岗位下降 18%',
        links: [
          { label: '月薪最高 7 万+！Q1 AI 漫剧抢人潮：技术开发岗最高薪、1–3 年经验最吃香（DataEye 研究院，澎湃号·湃客 2026-03-30）', url: 'https://www.thepaper.cn/newsDetail_forward_32860560' },
        ],
      },
      {
        id: 'sup-04',
        html:
          '<a href="https://news.qq.com/rain/a/20260414A06UBA00" target="_blank" rel="noopener">Q1 AI 漫剧抢人潮：70K 高薪疯抢 AI 人才，大厂跨界布局？</a>（腾讯新闻 2026-04-14）：DataEye 研究院 Q1 招聘观察的同题报道版本，聚焦 70K 月薪抢 AI 漫剧人才与大厂跨界布局',
        text:
          'Q1 AI 漫剧抢人潮：70K 高薪疯抢 AI 人才，大厂跨界布局？（腾讯新闻 2026-04-14）：DataEye 研究院 Q1 招聘观察的同题报道版本，聚焦 70K 月薪抢 AI 漫剧人才与大厂跨界布局',
        links: [
          { label: 'Q1 AI 漫剧抢人潮：70K 高薪疯抢 AI 人才，大厂跨界布局？（腾讯新闻 2026-04-14）', url: 'https://news.qq.com/rain/a/20260414A06UBA00' },
        ],
      },
      {
        id: 'sup-05',
        html:
          '<a href="https://www.cnii.com.cn/rmydb/202611/t20261105_768005.html" target="_blank" rel="noopener">AI 短剧的「红」与「问」——从「红果为什么红了」说起</a>（人民邮电报 2026-11-05）：以红果为切口，讨论 AI 短剧的规模化扩张与待解问题',
        text:
          'AI 短剧的「红」与「问」——从「红果为什么红了」说起（人民邮电报 2026-11-05）：以红果为切口，讨论 AI 短剧的规模化扩张与待解问题',
        links: [
          { label: 'AI 短剧的「红」与「问」——从「红果为什么红了」说起（人民邮电报 2026-11-05）', url: 'https://www.cnii.com.cn/rmydb/202611/t20261105_768005.html' },
        ],
      },
    ],
  },
  {
    id: 'supplement-governance',
    title: '五、补充：平台治理与规范授权',
    declaredCount: 5,
    items: [
      {
        id: 'sup-06',
        html:
          '<a href="https://finance.sina.com.cn/tech/roll/2026-09-03/doc-iniqpzpu2027947.shtml" target="_blank" rel="noopener">剧本保底大降，红果对 AI 短剧进行供给侧改革</a>（三易生活，新浪科技转载 2026-09-03）：红果 8 月 25 日通知、8 月 27 日起执行新剧本政策，S+ 级保底 1 万元、S 级 5000 元，A+/A 级取消保底（此前 S+ 4 万元、S 级 2 万元）；2026 年上半年抖音端原生新上线 AI 短剧超 22.19 万部，一季度 AI 微短剧产量占比超 95%、播放量约 4%',
        text:
          '剧本保底大降，红果对 AI 短剧进行供给侧改革（三易生活，新浪科技转载 2026-09-03）：红果 8 月 25 日通知、8 月 27 日起执行新剧本政策，S+ 级保底 1 万元、S 级 5000 元，A+/A 级取消保底（此前 S+ 4 万元、S 级 2 万元）；2026 年上半年抖音端原生新上线 AI 短剧超 22.19 万部，一季度 AI 微短剧产量占比超 95%、播放量约 4%',
        links: [
          { label: '剧本保底大降，红果对 AI 短剧进行供给侧改革（三易生活，新浪科技转载 2026-09-03）', url: 'https://finance.sina.com.cn/tech/roll/2026-09-03/doc-iniqpzpu2027947.shtml' },
        ],
      },
      {
        id: 'sup-07',
        html:
          '<a href="https://www.thepaper.cn/newsDetail_forward_34454434" target="_blank" rel="noopener">红果更新 AI 剧剧本政策：S 级保底涨至 1.5 万元，A 级无保底、B 级不予合作</a>（澎湃号·湃客 2026-11-12）：红果《【AI 剧】编剧和剧本合作政策（2026 年 11 月版）》调整剧本保底与分级合作方式',
        text:
          '红果更新 AI 剧剧本政策：S 级保底涨至 1.5 万元，A 级无保底、B 级不予合作（澎湃号·湃客 2026-11-12）：红果《【AI 剧】编剧和剧本合作政策（2026 年 11 月版）》调整剧本保底与分级合作方式',
        links: [
          { label: '红果更新 AI 剧剧本政策：S 级保底涨至 1.5 万元，A 级无保底、B 级不予合作（澎湃号·湃客 2026-11-12）', url: 'https://www.thepaper.cn/newsDetail_forward_34454434' },
        ],
      },
      {
        id: 'sup-08',
        html:
          '<a href="https://www.thepaper.cn/newsDetail_forward_27891619" target="_blank" rel="noopener">强化审核机制 微短剧行业再出新规</a>（澎湃号·媒体 2024-06-28）：2024 年 6 月 1 日起微短剧按投资额分类分层审核——100 万元以上由广电总局审核、30 万–100 万元由省级广电审核、30 万元以下由平台履行内容管理责任，未经审核备案不得上网；截至 6 月 1 日 3309 部、约 22.7 万集完成备案',
        text:
          '强化审核机制 微短剧行业再出新规（澎湃号·媒体 2024-06-28）：2024 年 6 月 1 日起微短剧按投资额分类分层审核——100 万元以上由广电总局审核、30 万–100 万元由省级广电审核、30 万元以下由平台履行内容管理责任，未经审核备案不得上网；截至 6 月 1 日 3309 部、约 22.7 万集完成备案',
        links: [
          { label: '强化审核机制 微短剧行业再出新规（澎湃号·媒体 2024-06-28）', url: 'https://www.thepaper.cn/newsDetail_forward_27891619' },
        ],
      },
      {
        id: 'sup-09',
        html:
          '<a href="https://www.thepaper.cn/newsDetail_forward_34492069" target="_blank" rel="noopener">红果短剧：截至 10 月累计治理肖像侵权作品超 4.3 万部</a>（澎湃新闻 2026-11-17）：《关于肖像侵权专项治理的公告》显示累计拦截、下架、整改疑似侵权作品 43,992 部，其中 99% 为平台主动前置拦截；8 月上线免费预检工具，累计检测物料近 80 万例、提前拦截不合格素材 9 万余例',
        text:
          '红果短剧：截至 10 月累计治理肖像侵权作品超 4.3 万部（澎湃新闻 2026-11-17）：《关于肖像侵权专项治理的公告》显示累计拦截、下架、整改疑似侵权作品 43,992 部，其中 99% 为平台主动前置拦截；8 月上线免费预检工具，累计检测物料近 80 万例、提前拦截不合格素材 9 万余例',
        links: [
          { label: '红果短剧：截至 10 月累计治理肖像侵权作品超 4.3 万部（澎湃新闻 2026-11-17）', url: 'https://www.thepaper.cn/newsDetail_forward_34492069' },
        ],
      },
      {
        id: 'sup-10',
        html:
          '<a href="https://news.sina.cn/bignews/insight/2026-11-28/detail-inkahvme4832573.d.html?vt=4" target="_blank" rel="noopener">邵阳人演邵阳故事，戚薇授权 AI 分身，素人卖脸每集 99 元——当「买脸」取代「偷脸」，AI 短剧正在重构怎样的创作契约？</a>（新浪新闻 BigNews 2026-11-28）：梳理戚薇对《末日盛夏》数字分身的有限授权（不买断、保留审核与否决权）、素人肖像 200 元 / 年与演员 800–1000 元 / 部的报价口径，并提示「每集 99 元」暂无可靠报道对应、AI 短剧回本率不足 1.3%；<em>页面标注内容由 AI 生成</em>',
        text:
          '邵阳人演邵阳故事，戚薇授权 AI 分身，素人卖脸每集 99 元——当「买脸」取代「偷脸」，AI 短剧正在重构怎样的创作契约？（新浪新闻 BigNews 2026-11-28）：梳理戚薇对《末日盛夏》数字分身的有限授权（不买断、保留审核与否决权）、素人肖像 200 元 / 年与演员 800–1000 元 / 部的报价口径，并提示「每集 99 元」暂无可靠报道对应、AI 短剧回本率不足 1.3%；页面标注内容由 AI 生成',
        links: [
          { label: '当「买脸」取代「偷脸」：戚薇授权 AI 分身与素人卖脸报价（新浪新闻 BigNews 2026-11-28）', url: 'https://news.sina.cn/bignews/insight/2026-11-28/detail-inkahvme4832573.d.html?vt=4' },
        ],
      },
    ],
  },
  {
    id: 'supplement-creators',
    title: '六、补充：创作者与 AI 生产',
    declaredCount: 4,
    items: [
      {
        id: 'sup-11',
        html:
          '<a href="https://www.36kr.com/p/3725670666828417" target="_blank" rel="noopener">真人短剧降薪大调查</a>（娱乐资本论，36 氪 2026-03-17）：编剧剧本收购价从 3 万元跌至 1 万元，配音从 140 元 / 小时压到 45 元，群演日薪从 150 元腰斩至 80 元；西安多家头部承制公司节后裁员或转做 AI，AI 抽卡师底薪降至 2000–3000 元',
        text:
          '真人短剧降薪大调查（娱乐资本论，36 氪 2026-03-17）：编剧剧本收购价从 3 万元跌至 1 万元，配音从 140 元 / 小时压到 45 元，群演日薪从 150 元腰斩至 80 元；西安多家头部承制公司节后裁员或转做 AI，AI 抽卡师底薪降至 2000–3000 元',
        links: [
          { label: '真人短剧降薪大调查（娱乐资本论，36 氪 2026-03-17）', url: 'https://www.36kr.com/p/3725670666828417' },
        ],
      },
      {
        id: 'sup-12',
        html:
          '<a href="https://www.inewsweek.cn/people/2026-09-02/31863.shtml" target="_blank" rel="noopener">戚薇回应「卖脸」争议</a>（中国新闻周刊 2026-09-02）：戚薇就 AI 短剧使用其数字分身引发的「卖脸」争议接受采访并作出回应',
        text:
          '戚薇回应「卖脸」争议（中国新闻周刊 2026-09-02）：戚薇就 AI 短剧使用其数字分身引发的「卖脸」争议接受采访并作出回应',
        links: [
          { label: '戚薇回应「卖脸」争议（中国新闻周刊 2026-09-02）', url: 'https://www.inewsweek.cn/people/2026-09-02/31863.shtml' },
        ],
      },
      {
        id: 'sup-13',
        html:
          '<a href="https://news.qq.com/rain/a/20260728A064YH00" target="_blank" rel="noopener">女星虞书欣疑似被 AI 融脸和声音，工作室发布声明：即刻全面下架并永久删除</a>（红网，腾讯新闻 2026-07-28）：工作室称从未开放肖像与声音的 AI 使用授权，相关 AI 短剧、AI 漫剧及短视频均属侵权，已全面取证并将诉诸法律',
        text:
          '女星虞书欣疑似被 AI 融脸和声音，工作室发布声明：即刻全面下架并永久删除（红网，腾讯新闻 2026-07-28）：工作室称从未开放肖像与声音的 AI 使用授权，相关 AI 短剧、AI 漫剧及短视频均属侵权，已全面取证并将诉诸法律',
        links: [
          { label: '女星虞书欣疑似被 AI 融脸和声音，工作室发布声明（红网，腾讯新闻 2026-07-28）', url: 'https://news.qq.com/rain/a/20260728A064YH00' },
        ],
      },
      {
        id: 'sup-14',
        html:
          '<a href="https://www.sohu.com/a/1045362117_121345914" target="_blank" rel="noopener">1.98 元、40 秒，一个明星的声音就被「偷」走了</a>（大众网，搜狐 2026-07-03）：转引中新网《民生调查局》调查——70–100 元可定制 1 分钟内的明星 AI 推广视频，1.98 元可永久克隆音色、上传 10 秒原声约 40 秒生成；律师指其涉肖像权、声音权侵权及虚假宣传',
        text:
          '1.98 元、40 秒，一个明星的声音就被「偷」走了（大众网，搜狐 2026-07-03）：转引中新网《民生调查局》调查——70–100 元可定制 1 分钟内的明星 AI 推广视频，1.98 元可永久克隆音色、上传 10 秒原声约 40 秒生成；律师指其涉肖像权、声音权侵权及虚假宣传',
        links: [
          { label: '1.98 元、40 秒，一个明星的声音就被「偷」走了（大众网，搜狐 2026-07-03）', url: 'https://www.sohu.com/a/1045362117_121345914' },
        ],
      },
    ],
  },
];

export const SOURCE_STRUCTURE = {
  headHtml: '信源结构 · 共 <b>54</b> 条来源，其中 <b>50</b> 条附原文链接',
  headText: '信源结构 · 共 54 条来源，其中 50 条附原文链接',
  total: 54,
  linked: 50,
  items: [
    {
      count: 13,
      label: '行业与市场数据',
      desc: '中国网络视听协会《白皮书》《创作指引》、中国艺术报、经济参考报、央广网、证券时报、DataEye、艾媒咨询、国家电影局',
    },
    {
      count: 12,
      label: '调查与个案报道',
      desc: '腾讯新闻、新京报、北青报、每日经济新闻、人民日报客户端、羊城晚报、中新网等',
    },
    {
      count: 12,
      label: '政策与司法文件',
      desc: '国家广播电视总局、央视新闻、新华社、新华网、经济日报、中国经济网、法治日报',
    },
    {
      count: 3,
      label: '采访与自有调研',
      desc: '编剧与观众访谈、产业链价格与平台观察（当事人均按要求化名），不附公开链接',
    },
    {
      count: 5,
      label: '补充：行业报告与市场观察',
      desc: '三个皮匠报告（Holywater Tech 与 Owl & Co 受众洞察）、央视网 / 中新网、DataEye 研究院、腾讯新闻、人民邮电报',
    },
    {
      count: 5,
      label: '补充：平台治理与规范授权',
      desc: '红果剧本保底与剧本合作政策、微短剧备案新规、红果肖像侵权专项治理、戚薇 AI 分身授权与创作契约观察',
    },
    {
      count: 4,
      label: '补充：创作者与 AI 生产',
      desc: '娱乐资本论 / 36 氪降薪调查、中国新闻周刊戚薇访谈、红网虞书欣工作室声明、大众网声音克隆调查',
    },
  ],
};

export const SOURCE_NOTES = [
  {
    id: 'method',
    html:
      '<b>调查方法：</b>本报道的全部数据与政策来源集中列于上方「证据清单」，机构名与标题均可点击跳转原文：引自公开报告的逐条列明来源与发布时间；采访与调研所得逐项标注为 <em>【数据制作组整理】</em>；结构性结论（题材分布、相似度鉴定）均说明推导依据。需要说明的是，不同来源对「上线微短剧」的统计口径并不一致（是否含小程序短剧、备案数与实际上线数之别），本报道保留各来源的原始表述，不作合并换算。数据统计截至 2026 年 11 月。',
    text:
      '调查方法：本报道的全部数据与政策来源集中列于上方「证据清单」，机构名与标题均可点击跳转原文：引自公开报告的逐条列明来源与发布时间；采访与调研所得逐项标注为【数据制作组整理】；结构性结论（题材分布、相似度鉴定）均说明推导依据。需要说明的是，不同来源对「上线微短剧」的统计口径并不一致（是否含小程序短剧、备案数与实际上线数之别），本报道保留各来源的原始表述，不作合并换算。数据统计截至 2026 年 11 月。',
  },
  {
    id: 'production',
    html:
      '<b>制作说明：</b>① 本页人物（七海、张阿姨、李楠）均为化名；取证影像、九张剧照、素颜底脸与线索板人证照片，均为情境化 AI 演绎 / AI 生成示意肖像，非真实照片；② 「声音盲测」A 轨为演员原声，B 轨为 AI 语音克隆合成（同一句台词，两轨响度已归一化）；③ 采访与调研所得数据由制作组独立采集，与公开报道口径可能存在差异，已逐项标注；④ <b>本作品由 AIGC 技术辅助创作</b>：页面中的 AI 演绎影像、AI 克隆语音与部分可视化素材由 AIGC 工具生成或辅助完成，所用工具、创作流程与人机协作比例详见《研发与使用说明》。',
    text:
      '制作说明：① 本页人物（七海、张阿姨、李楠）均为化名；取证影像、九张剧照、素颜底脸与线索板人证照片，均为情境化 AI 演绎 / AI 生成示意肖像，非真实照片；② 「声音盲测」A 轨为演员原声，B 轨为 AI 语音克隆合成（同一句台词，两轨响度已归一化）；③ 采访与调研所得数据由制作组独立采集，与公开报道口径可能存在差异，已逐项标注；④ 本作品由 AIGC 技术辅助创作：页面中的 AI 演绎影像、AI 克隆语音与部分可视化素材由 AIGC 工具生成或辅助完成，所用工具、创作流程与人机协作比例详见《研发与使用说明》。',
  },
];

export const SOURCE_CREDIT = '数据新闻 · 探案特辑 ｜ 2026 年 11 月 ｜ 本作品由 AIGC 技术辅助创作';

export const SOURCE_LINK_COUNT = 52;
export const SOURCE_UNIQUE_LINK_COUNT = 50;
export const SOURCE_ENTRY_COUNT = 46;

const SOURCES = {
  title: SOURCES_TITLE,
  hint: SOURCES_HINT,
  categories: SOURCE_CATEGORIES,
  structure: SOURCE_STRUCTURE,
  notes: SOURCE_NOTES,
  credit: SOURCE_CREDIT,
  linkCount: SOURCE_LINK_COUNT,
  uniqueLinkCount: SOURCE_UNIQUE_LINK_COUNT,
  entryCount: SOURCE_ENTRY_COUNT,
};

export default SOURCES;

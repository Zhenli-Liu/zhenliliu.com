// A public, fictional example. Its only source images are the reviewed DesignMatrix assets.
(() => {
  const root = document.querySelector('#supermatrix-demo')
  if (!root) return
  const images = new URL('assets/ninebot/images/reviewed/', document.currentScript.src)
  const t = (zh, english) => document.documentElement.lang.startsWith('en') ? english : zh
  // Each field has a short matrix entry and the rationale behind it.
  const modelCopy = {zh: {
    A1: ['地铁接驳',
      ['换乘通勤', '早高峰，手里还拿着咖啡。走到地铁口，最好能单手把车收起来。'],
      ['折叠立杆', '把折叠拨片移到拇指够得着的地方，立杆收起后正好是提手。'],
      ['折叠确认', '卡扣合上时响一声，仪表同步打勾。提车前不必弯腰检查。'],
      ['雾银与淡紫', '哑光银色收住车身的反光，只在拨片上留一抹紫。'],
      ['一手换乘', '镜头跟着那杯咖啡，从骑行到拎车进站，始终没换手。']],
    A2: ['楼梯通勤',
      ['老城住户', '住在没有电梯的老楼，每天出门的第一段路是三层楼梯。'],
      ['中置提手', '折叠后提手落在重心上方，提起时车尾不往下坠。'],
      ['提握标记', '折好后，两段刻线对齐，标出握住车身最平衡的位置。'],
      ['浅紫刻线', '在深灰立杆上用两段浅紫色短线指示提握处。'],
      ['拎上三楼', '从楼道跟拍到家门，让人看到转过狭窄楼梯时车身离墙多远。']],
    A3: ['桌下收纳',
      ['共享办公', '工位每天都可能换，希望把车收在脚边，不占过道。'],
      ['内收车把', '把手向内合拢，折起的车身可以贴着桌腿停放。'],
      ['收纳提示', '两侧把手都收好后，仪表上的两段短线合成一个点。'],
      ['低调石墨灰', '车身和踏板用同一层灰，只在折叠关节上点出紫色。'],
      ['一张桌子', '用俯拍展示桌下的车、椅子和背包，留出一条完整的走道。']],
    B1: ['放学去球场',
      ['球场常客', '放学后朋友招手就想上场，头盔却只能搁在长椅上。'],
      ['立杆锁扣', '把头盔锁扣嵌进立杆，接触头盔的边缘包一圈软胶。'],
      ['落锁提示', '扣好后，仪表亮起一把小锁，转身去打球前看一眼就知道。'],
      ['薄荷绿锁扣', '把薄荷绿留给锁扣和仪表上的锁，两个位置一眼就能对上。'],
      ['直接上场', '从扣上头盔锁切到接球的双手，把放学后的几秒钟拍完整。']],
    B2: ['图书馆门口',
      ['晚自习', '常在闭馆后取车，希望在一排相似的车里安静地找到自己的。'],
      ['环形灯带', '锁扣外缘嵌一圈细灯，从车棚侧面也能看到。'],
      ['静音寻车', '在手机上点一下，锁扣呼吸两次，不发出提示音。'],
      ['夜光绿环', '用一圈柔和的绿光呼应车身标记，夜里也能认出来。'],
      ['安静找车', '画面停在安静的车棚，书页翻过的声音里，一圈灯慢慢亮起来。']],
    B3: ['穿梭两堂课',
      ['跨校区上课', '换教室时抱着模型和书，想少腾一次手去取头盔。'],
      ['侧开挂扣', '把开口转向车身外侧，手背不必绕过立杆。'],
      ['一按解锁', '解锁后挂扣轻轻弹开，手指勾住盔带就能取走。'],
      ['撞色开口', '深色软胶衬出亮绿色开口，视线自然落在按压处。'],
      ['课间十分钟', '跟拍一个建筑模型从教室到工作室，看另一只手怎样完成取盔。']],
    C1: ['湖边折返',
      ['周末骑游', '本打算在湖边折返，看到下一个弯道，又想多骑一段。'],
      ['前轮减震', '把减震弹簧留在前轮上方，铺装路接上碎石路时减轻颠簸。'],
      ['剩余里程', '把可骑公里数放在仪表中心，停下来拍照时就能估算回程。'],
      ['落日橙', '用暖橙标出弹簧和里程单位，和深灰踏板拉开明暗。'],
      ['再多一弯', '把回程里程和湖岸的弯道放在同一个镜头里，留给骑手做决定。']],
    C2: ['野外取景',
      ['风光摄影', '背着相机沿林道慢骑，遇到好光线就停下来取景。'],
      ['加宽脚撑', '脚撑末端加宽，让车停在松软的路肩上更稳。'],
      ['驻车确认', '脚撑放下后显示驻车标记，拿相机之前可以先确认。'],
      ['岩灰与橙', '大面积岩灰融入山路，脚撑末端用橙色标出落脚点。'],
      ['等一道光', '从停稳的车摇到湖面上的光斑，让观众跟着骑手停下来。']],
    C3: ['结伴远行',
      ['小队骑行', '和朋友沿绿道骑一整天，关心下一次补给前还有多少余量。'],
      ['宽屏仪表', '横向拉宽仪表，把导航和剩余里程放在同一视野内。'],
      ['返程提醒', '可骑里程接近回程距离时，提前提示骑手考虑折返。'],
      ['橙色路标', '用连续的橙色短线串起车身和地图里的路径符号。'],
      ['一起回来', '一组远景从清晨的集合点开始，傍晚回到同一盏路灯下。']]
  }, en: {
    A1: ['Metro connection',
      ['Metro riders', 'At rush hour, a commuter has coffee in one hand and needs to fold the scooter with the other.'],
      ['Folding stem', 'Put the latch within thumb reach. The folded stem doubles as a handle.'],
      ['Fold confirmed', 'A click and a tick on the display confirm the latch has caught. No need to bend down to check.'],
      ['Silver and lilac', 'Matt silver softens reflections. A single lilac accent picks out the latch.'],
      ['One free hand', 'Follow the coffee cup all the way to the platform. It never changes hands.']],
    A2: ['Up the stairs',
      ['Walk-up flats', 'The first leg of every commute is three flights of stairs.'],
      ['Centre grip', 'Place the grip above the centre of gravity so the rear wheel stays level.'],
      ['Grip guide', 'Two marks line up when folded to show the balance point.'],
      ['Lilac marks', 'Two lilac strokes pick out the grip against a charcoal stem.'],
      ['Three flights', 'Follow the rider upstairs to show how the scooter clears a tight turn.']],
    A3: ['Under the desk',
      ['Hot desks', 'A different desk each day calls for storage that keeps the aisle clear.'],
      ['Folding grips', 'Grips fold in so the scooter can rest against a desk leg.'],
      ['Stowed signal', 'Two lines on the display meet in a dot when both grips are folded.'],
      ['Graphite', 'Match the frame to the deck and reserve purple for the joints.'],
      ['One desk', 'An overhead shot shows the scooter, chair and bag with room to walk past.']],
    B1: ['After school',
      ['Court regulars', 'Friends are calling for a game, but the only place for a helmet is the bench.'],
      ['Helmet lock', 'Inset the lock into the stem. Soft rubber protects the helmet.'],
      ['Lock status', 'A padlock lights up on the display so the rider can check it at a glance.'],
      ['Mint latch', 'Match the mint latch to the lock icon on the display.'],
      ['Straight to play', 'Cut from hands securing the helmet to those same hands catching the ball.']],
    B2: ['At the library',
      ['Late study', 'Leaving the library after dark, a student wants to find their scooter quietly.'],
      ['Light ring', 'A slim ring around the lock stays visible from the side.'],
      ['Silent locator', 'Tap the phone to pulse the light twice without a sound.'],
      ['Soft green', 'A gentle green glow echoes the marking on the stem after dark.'],
      ['Quiet arrival', 'A ring of light fades up in a quiet row of scooters to the sound of a page turning.']],
    B3: ['Between classes',
      ['Campus trips', 'Carrying books and a model between classes leaves only one hand for a helmet.'],
      ['Side latch', 'Turn the opening outwards so the wrist can stay clear of the stem.'],
      ['Tap to unlock', 'The latch springs open so a finger can lift the strap away.'],
      ['Bright edge', 'Bright green against dark rubber draws the eye to the release.'],
      ['Ten minutes', 'Follow a model from class to studio while the other hand collects the helmet.']],
    C1: ['Lakeside turn',
      ['Weekend rides', 'The lake was the turning point until the next bend came into view.'],
      ['Suspension', 'A spring above the front wheel softens the transition from tarmac to gravel.'],
      ['Range left', 'Keep remaining kilometres in the centre so a photo stop doubles as a range check.'],
      ['Sunset orange', 'Warm orange highlights the spring and distance units against a dark grey deck.'],
      ['One more bend', 'Keep the curve of the shore and the range readout in a single shot.']],
    C2: ['Chasing light',
      ['Photographers', 'A camera on their back, riders stop when the light changes on the trail.'],
      ['Wide stand', 'A wider foot gives the stand more purchase on soft ground.'],
      ['Park status', 'A parking symbol confirms the stand is down before the camera comes out.'],
      ['Stone grey', 'Stone grey blends into the hillside. Orange marks the foot of the stand.'],
      ['Wait for light', 'Pan from the parked scooter to light on the lake and pause with the rider.']],
    C3: ['Riding together',
      ['Group rides', 'On a day out with friends, riders need to know if they can reach the next stop.'],
      ['Wide display', 'A wider screen keeps directions and range in the same field of view.'],
      ['Return alert', 'Prompt the rider as remaining range approaches the distance home.'],
      ['Orange trail', 'Orange dashes connect the markings on the frame to the route on the map.'],
      ['Home together', 'Start at the meeting point at dawn and return to the same streetlight at dusk.']]
  }}

  // One illustrated board for DesignMatrix, the journal and the project reader.
  const original = document.createElement('div')
  original.className = 'scooter-map'
  function drawBoard() {
    original.innerHTML = `<table aria-labelledby="scooter-title">
      <thead><tr>
        <th scope="col"><span>${t('使用场景','Use cases')}</span><span>${t('与生活方式','& lifestyle')}</span></th><th scope="col">${t('产品线','Series')}</th><th scope="col">${t('造型结构','Form')}</th><th scope="col">${t('色彩材质','Colour & finish')}</th><th scope="col">${t('交互反馈','Feedback')}</th>
      </tr></thead>
      <tbody>
        <tr class="metro">
          <th scope="row">
            <svg class="scene" aria-hidden="true" viewBox="0 0 64 64">
              <rect x="15" y="7" width="34" height="39" rx="8"/>
              <path d="M22 46 13 57m29-11 9 11m-33-6h28M27 12h10"/>
              <rect x="20" y="17" width="24" height="14" rx="2" fill="var(--swatch)"/>
              <path d="M32 17v14M22 38h3m14 0h3" stroke-width="3"/>
            </svg>
            <span>${t('换乘地铁','To the metro')}</span>
          </th>
          <td class="range">
            <svg aria-hidden="true" viewBox="0 0 96 64" fill="currentColor">
              <path d="M20 53h36q3 0 5-4l5-10 4 2-6 12q-1 3-6 3H20ZM58 5h15v3H58Z"/>
              <path d="m64 7 10 46M12 52q3-12 14-6l5 8M64 51q2-8 11-7" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round"/>
              <path d="m67 34 3 8" stroke="currentColor" stroke-width="5.5"/>
              <circle cx="20" cy="53" r="6.6"/><circle cx="74" cy="53" r="6.6"/>
              <path d="M20 53h.1m53.9 0h.1" stroke="var(--swatch)" stroke-width="4" stroke-linecap="round"/>
            </svg>
            <span>${t('A · 轻便','A · Light')}</span>
          </td>
          <td>
            <svg class="part" aria-hidden="true" viewBox="0 0 64 64">
              <path d="M37 37 29 7h8l8 30M12 44h27" stroke-dasharray="3 4"/>
              <path d="M10 51h24l5-7 8 5-7 9H10" fill="currentColor"/>
              <circle cx="43" cy="42" r="8" fill="var(--swatch)"/>
              <circle cx="43" cy="42" r="1.75" fill="currentColor"/>
              <path d="M22 13Q11 19 11 33l-5-7m5 7 7-6"/>
            </svg>
            <span>${t('折叠立杆','Folding stem')}</span>
          </td>
          <td><div class="finish" aria-hidden="true"></div><span>${t('哑光铝材','Matt aluminium')}</span></td>
          <td>
            <svg aria-hidden="true" viewBox="0 0 84 64">
              <rect x="7" y="13" width="70" height="38" rx="12" fill="currentColor"/>
              <circle cx="42" cy="32" r="12" stroke="var(--swatch)" stroke-width="2.4" fill="none"/>
              <path d="m36 32 4 4 8-8" stroke="white" stroke-width="2.6" stroke-linecap="round" fill="none"/>
            </svg>
            <span>${t('折叠到位','Fold confirmed')}</span>
          </td>
        </tr>
        <tr class="court">
          <th scope="row">
            <svg class="scene" aria-hidden="true" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="24" fill="var(--swatch)"/>
              <g transform="rotate(-32 32 32)"><path d="M8 32h48M32 8v48M17 13q19 19 0 38M47 13q-19 19 0 38"/></g>
            </svg>
            <span>${t('放学打球','After-school game')}</span>
          </th>
          <td class="range">
            <svg aria-hidden="true" viewBox="0 0 96 64" fill="currentColor">
              <path d="M18 52h37q4 0 6-5l5-10 6 2-7 14q-2 4-7 4H25ZM55 5h18v4H55Zm7 4h5l11 44h-5Z"/>
              <path d="M8 50q3-10 14-8 6 1 10 11M64 51q3-13 17-9" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/>
              <rect x="60" y="22" width="11" height="8" rx="3"/>
              <circle cx="18" cy="52" r="8"/><circle cx="76" cy="52" r="8"/>
              <path d="M18 52h.1m57.9 0h.1" stroke="var(--swatch)" stroke-width="5" stroke-linecap="round"/>
            </svg>
            <span>${t('B · 校园','B · Campus')}</span>
          </td>
          <td>
            <svg class="part" aria-hidden="true" viewBox="0 0 64 64">
              <path d="M34 6h12l11 52H45Z" fill="currentColor"/>
              <path d="M40 22H24a11 11 0 0 0 0 22h7" stroke-width="5"/>
              <path d="M30 39h12v10H30z" fill="var(--swatch)"/>
              <path d="M35 17h13l2 10H37Z" fill="var(--swatch)"/>
              <path d="M22 44v11M16 44v11" stroke-width="2"/>
            </svg>
            <span>${t('立杆锁扣','Helmet lock')}</span>
          </td>
          <td><div class="finish" aria-hidden="true"></div><span>${t('软胶包边','Rubber trim')}</span></td>
          <td>
            <svg aria-hidden="true" viewBox="0 0 84 64">
              <rect x="7" y="13" width="70" height="38" rx="12" fill="currentColor"/>
              <path d="M36 31v-4a6 6 0 0 1 12 0v4" fill="none" stroke="white" stroke-width="2.6"/>
              <rect x="33" y="29" width="18" height="14" rx="3" fill="var(--swatch)"/>
              <path d="M42 35v3" stroke="currentColor" stroke-linecap="round" stroke-width="3"/>
            </svg>
            <span>${t('落锁提示','Lock status')}</span>
          </td>
        </tr>
        <tr class="trail">
          <th scope="row">
            <svg class="scene" aria-hidden="true" viewBox="0 0 64 64">
              <circle cx="44" cy="17" r="9" fill="var(--swatch)"/>
              <path d="M5 51 24 16l19 35ZM36 38l7-12 16 25H43M17 29l7 4 7-4"/>
            </svg>
            <span>${t('周末骑游','Weekend ride')}</span>
          </th>
          <td class="range">
            <svg aria-hidden="true" viewBox="0 0 96 64" fill="currentColor">
              <path d="M12 45h11l9 5h22l10-15 6 5-9 17H30l-12-7h-6Zm41-40h21v4H53Zm7 3h6l8 30-6 1Z"/>
              <path d="m16 50 18 5m28-8 18 3-10-14" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
              <path d="M6 44q10-11 23-1m40-2q6-6 17-3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
              <circle cx="16" cy="50" r="10"/><circle cx="80" cy="50" r="10"/>
              <path d="M16 50h.1m63.9 0h.1" stroke="var(--swatch)" stroke-width="7" stroke-linecap="round"/>
            </svg>
            <span>${t('C · 远行','C · Tour')}</span>
          </td>
          <td>
            <svg class="part" aria-hidden="true" viewBox="0 0 64 64">
              <g transform="rotate(-28 32 32)">
                <path d="M29 10h6v44h-6Z" fill="currentColor"/>
                <circle cx="32" cy="10" r="5"/><circle cx="32" cy="54" r="5"/>
                <path d="M22 18h20M22 46h20" stroke-width="4"/>
                <path d="m23 26 18-4m-18 12 18-4m-18 12 18-4" stroke-width="6"/>
                <path d="m23 26 18-4m-18 12 18-4m-18 12 18-4" stroke="var(--swatch)" stroke-width="2.5"/>
              </g>
            </svg>
            <span>${t('前轮减震','Front suspension')}</span>
          </td>
          <td><div class="finish" aria-hidden="true"></div><span>${t('防滑纹理','Grippy tread')}</span></td>
          <td>
            <svg aria-hidden="true" viewBox="0 0 84 64">
              <rect x="7" y="13" width="70" height="38" rx="12" fill="currentColor"/>
              <path d="M20 25h10v7H20v7h10m5-14v8h11m-3-8v14" stroke="white" stroke-width="2.6" fill="none"/>
              <text x="49" y="40" fill="var(--swatch)" font-size="12" font-weight="700">km</text>
            </svg>
            <span>${t('剩余里程','Range left')}</span>
          </td>
        </tr>
      </tbody>
    </table>`
    document.querySelector('#design-matrix .scooter-map table')?.replaceWith(original.firstElementChild.cloneNode(true))
  }
  const lines = ['metro', 'court', 'trail']
  const ids = Object.keys(modelCopy.zh)
  const selected = ['A1', 'B1', 'C1']
  const changes = new Map()
  const line = id => 'ABC'.indexOf(id[0])
  const photo = (id, suffix = '') => new URL('matrix-' + lines[line(id)] + suffix + '.webp', images).href
  const palette = {
    A1: ['#e3e4e6', '#bcbaff', '#585767'], A2: ['#bcbaff', '#73737b', '#302f39'], A3: ['#45454a', '#23242a', '#aaa3fb'],
    B1: ['#65edc2', '#d0f4ea', '#22232a'], B2: ['#253634', '#46977b', '#9efbcb'], B3: ['#8af7af', '#2b3231', '#696e74'],
    C1: ['#ffb678', '#ff7d30', '#303236'], C2: ['#99968c', '#373635', '#ff8e31'], C3: ['#f06e25', '#ffb678', '#332b2a']
  }
  const words = (id, i) => changes.get(id + i) || { title: models[id][i+1][0], body: models[id][i+1][1] }
  const safe = str => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const swatches = id => '<span class="sm-colors" aria-hidden="true">' +
    palette[id].map(color => '<i style="background:' + color + '"></i>').join('') + '</span>'
  const scooter = id => original.querySelector('.' + lines[line(id)] + ' .range svg').outerHTML
  const picture = (src, kind = '') => '<img class="' + kind + '" src="' + src + '" alt="" loading="lazy">'
  let draftURL
  let current = 'A1', view = root.dataset.start === 'board' ? 0 : 1, field = 0, expanded = -1
  const tabs = root.querySelector('.sm-tabs')
  const panel = root.querySelector('.sm-panel')
  let fields, teams, ranges, titles, models
  function localize() {
    fields = t(
      ['人群定位', '造型设计', '交互设计', '品牌视觉', '产品营销'],
      ['Audience', 'Form', 'Interaction', 'Identity', 'Marketing']
    )
    teams = t(
      ['用户研究', '工业设计', '用户体验', '品牌设计', '市场营销'],
      ['Research', 'Industrial design', 'Interaction design', 'Brand design', 'Marketing']
    )
    ranges = t(['轻便', '校园', '远行'], ['Light', 'Campus', 'Tour'])
    titles = t(['FigJam 画板', '型谱总览', '车型详情', '内容后台'],
      ['FigJam', 'Overview', 'Model', 'Contribute'])
    models = t(modelCopy.zh, modelCopy.en)
    drawBoard()
    tabs.setAttribute('aria-label', t('切换型谱视图','Matrix views'))
    tabs.innerHTML = titles.map((title,i) =>
      `<button type="button" role="tab" id="sm-view-${i}" aria-controls="sm-panel" data-view="${i}">${title}</button>`
    ).join('')
    show(view)
  }

  // Manual activation lets keyboard users explore tabs without discarding a draft.
  tabs.addEventListener('keydown', event => {
    const index = Number(event.target.dataset.view)
    const count = titles.length
    const next = { ArrowLeft:(index + count - 1) % count, ArrowRight:(index + 1) % count,
      Home:0, End:count - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    tabs.children[next].focus()
  })

  function board() {
    const figjam = original.cloneNode(true)
    figjam.querySelector('table').setAttribute('aria-label', titles[0])
    figjam.querySelector('table').removeAttribute('aria-labelledby')
    panel.replaceChildren(figjam)
  }

  function overview() {
    const headings = selected.map((id,k) => {
      const buttons = ids.filter(key => line(key) === k).map(key =>
        `<button type="button" data-model="${key}" aria-pressed="${id === key}" aria-label="${key} · ${models[key][0]}">${key}</button>`
      ).join('')
      return `<th scope="col" class="${lines[k]}">
        <button class="sm-range" type="button" data-model="${id}">${scooter(id)}<span>${id[0]} · ${ranges[k]}</span></button>
        <div class="sm-models layout-widths">${buttons}</div></th>`
    }).join('')
    const rows = fields.map((label, i) => {
      const cells = selected.map(id => {
        const item = words(id, i)
        let art = ''
        if (item.image) art = picture(item.image)
        else if (i === 0) art = picture(photo(id))
        else if (i === 3) art = swatches(id)
        return `<td><button type="button" data-model="${id}" data-topic="${i}" aria-label="${id} · ${label}">
          ${art}<span>${safe(item.title)}</span></button>
          <div class="sm-reveal" ${expanded === i ? '' : 'inert'}><div>
            <div class="sm-note">${safe(item.body)}</div>
          </div></div></td>`
      }).join('')
      return `<tr><th scope="row"><button type="button" data-compare="${i}" aria-expanded="${expanded === i}">${label}</button></th>${cells}</tr>`
    }).join('')
    panel.innerHTML = `<table class="sm-grid case-type-table" aria-label="${titles[1]}">
      <thead><tr><th scope="col">${t('产品线','Series')}</th>${headings}</tr></thead><tbody>${rows}</tbody></table>
      <div class="sm-help">${t('点击维度名称展开对照，点击车型编号查看完整策略。','Expand a row to compare across series. Select a model number for its full strategy.')}</div>`
  }

  function picker() {
    return `<select aria-label="${t('选择车型','Select model')}" class="sm-picker ${lines[line(current)]}">` +
      ids.map(id => `<option value="${id}" ${current === id ? 'selected' : ''}>${id} · ${models[id][0]}</option>`).join('') + '</select>'
  }

  function detail() {
    const content = fields.map((label,i) => {
      const item = words(current,i)
      return `<div class="sm-entry ${field === i ? 'sm-current' : ''}">
        <dt>${label}</dt><dd><strong>${safe(item.title)}</strong>${safe(item.body)}</dd></div>`
    }).join('')
    const pictures = fields.map((_,i) => words(current,i).image).filter(Boolean)
    const id = current
    panel.innerHTML = `<div class="sm-tools">${picker()}
        <button type="button" data-view="1">← ${titles[1]}</button></div>
      <div class="sm-split">
        <div class="sm-collage ${lines[line(id)]}">
          ${picture(photo(id))}
          <div class="sm-art">
            <div><div class="sm-scooter">${scooter(id)}</div>${swatches(id)}</div>
            ${picture(photo(id, '-kit'))}
          </div>
          ${picture(photo(id, '-grid'), 'sm-diary')}
          ${pictures.map(src => picture(src, 'sm-attachment')).join('')}
        </div>
        <dl class="sm-details">${content}</dl>
      </div>
      <button class="sm-edit" type="button" data-view="3">${t('为','Edit ')} ${id} ${t('上传资料','materials')} ↗</button>`
  }

  function editor() {
    const item = words(current, field)
    panel.innerHTML = `<form class="sm-form">
      <div class="sm-split"><label>${t('车型','Model')}${picker()}</label>
        <label>${t('供稿团队与栏目','Team and section')}
          <select class="sm-team">${teams.map((name,i) => `<option value="${i}" ${i === field ? 'selected' : ''}>${name} · ${fields[i]}</option>`).join('')}</select>
        </label></div>
      <label>${t('总览短标题','Overview title')}<input name="heading" required maxlength="36"></label>
      <label>${t('策略详情','Strategy')}<textarea name="strategy" required maxlength="400" rows="3"></textarea></label>
      <div class="sm-upload">
        <label>${t('上传配图（可选）','Upload image (optional)')}<input type="file" accept="image/jpeg,image/png,image/webp"></label>
        <button type="button" class="sm-sample">${t('使用示例图','Use sample image')}</button>
        <div class="sm-preview"></div>
      </div>
      <div class="sm-help">${t('模拟后台。图文只在当前页面预览，刷新后复原。','Simulation only. Changes stay on this page and reset on reload.')}</div>
      <div role="alert"></div>
      <div class="sm-tools">
        <button type="button" class="sm-reset" ${changes.has(current + field) ? '' : 'disabled'}>${t('还原此栏','Reset section')}</button>
        <button type="submit">${t('保存并查看车型','Save and view model')} →</button>
      </div></form>`
    const form = panel.querySelector('form')
    const {heading, strategy} = form.elements
    heading.value = item.title
    strategy.value = item.body
    const file = form.querySelector('[type=file]')
    const preview = form.querySelector('.sm-preview')
    const error = form.querySelector('[role=alert]')
    const submit = form.querySelector('[type=submit]')
    let image = item.image
    function showImage(url) {
      image = url
      preview.innerHTML = url ? picture(url) + '<button type="button" aria-label="' + t('移除配图','Remove image') + '">×</button>' : ''
    }
    showImage(image)
    function replace(url) {
      if (image?.startsWith('blob:') && image !== item.image) URL.revokeObjectURL(image)
      draftURL = url?.startsWith('blob:') ? url : null
      if (!draftURL) file.value = ''
      error.textContent = ''
      showImage(url)
    }
    form.querySelector('.sm-sample').onclick = () => replace(photo(current,field === 0 ? '-grid' : '-kit'))
    preview.onclick = event => { if (event.target.closest('button')) replace(null) }
    file.onchange = async () => {
      const upload = file.files[0]
      if (!upload) return
      if (!['image/png','image/jpeg','image/webp'].includes(upload.type) || upload.size > 5 * 1024 * 1024) {
        file.value = ''
        error.textContent = t('请选择 5 MB 以内的 JPG、PNG 或 WebP 图片。','Choose a JPG, PNG or WebP up to 5 MB.')
        return
      }
      const img = new Image()
      img.src = URL.createObjectURL(upload)
      submit.disabled = true
      try {
        await img.decode()
        if (form.isConnected && upload === file.files[0]) replace(img.src)
        else URL.revokeObjectURL(img.src)
      } catch {
        URL.revokeObjectURL(img.src)
        error.textContent = t('无法读取这张图片，请重新选择。','Could not read this image. Choose another file.')
      } finally { submit.disabled = false }
    }
    form.querySelector('.sm-reset').onclick = () => {
      if (item.image?.startsWith('blob:')) URL.revokeObjectURL(item.image)
      changes.delete(current + field)
      show(3)
    }
    form.onsubmit = event => {
      event.preventDefault()
      if (!heading.value.trim() || !strategy.value.trim()) {
        error.textContent = t('请填写标题和策略详情。','Enter a title and strategy.')
        return
      }
      if (item.image?.startsWith('blob:') && item.image !== image) URL.revokeObjectURL(item.image)
      draftURL = null
      changes.set(current + field, {title:heading.value.trim(), body:strategy.value.trim(), image})
      show(2)
      if (root.getBoundingClientRect().top < 0) root.scrollIntoView({block:'start'})
      panel.querySelector('select').focus({preventScroll:true})
    }
  }

  function show(next) {
    if (draftURL) URL.revokeObjectURL(draftURL)
    draftURL = null
    view = next
    for (const button of tabs.children) {
      const active = Number(button.dataset.view) === view
      button.setAttribute('aria-selected', String(active))
      button.tabIndex = active ? 0 : -1
    }
    panel.setAttribute('aria-labelledby', tabs.children[view].id)
    const render = [board, overview, detail, editor][view]
    render()
  }
  function select(id) {
    current = id
    selected[line(id)] = id
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    const {model, topic, compare, view: next} = button.dataset
    if (model) {
      select(model)
      field = Number(topic || 0)
      show(2)
      panel.querySelector('select').focus({preventScroll:true})
      root.scrollIntoView({block:'start'})
    } else if (compare !== undefined) {
      expanded = expanded === Number(compare) ? -1 : Number(compare)
      for (const toggle of panel.querySelectorAll('[data-compare]')) {
        const open = Number(toggle.dataset.compare) === expanded
        toggle.setAttribute('aria-expanded', String(open))
        for (const note of toggle.closest('tr').querySelectorAll('.sm-reveal')) note.inert = !open
      }
    } else if (next !== undefined && Number(next) !== view) {
      show(Number(next))
      if (!tabs.contains(button)) {
        tabs.children[view].focus({preventScroll:true})
        root.scrollIntoView({block:'nearest'})
      }
    }
  })
  panel.addEventListener('change', event => {
    const el = event.target
    if (el.matches('.sm-picker')) select(el.value)
    else if (el.matches('.sm-team')) field = Number(el.value)
    else return
    show(view)
    panel.querySelector(el.matches('.sm-picker') ? '.sm-picker' : '.sm-team').focus({preventScroll:true})
  })
  localize()
  new MutationObserver(localize).observe(document.documentElement, {attributes:true, attributeFilter:['lang']})
})()

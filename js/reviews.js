(() => {
  'use strict';

  // Sample content stays separate from submitted reviews and never inflates their average.
  const examples = new Map([
    ["Coco Mademoiselle", [0, "Vừa xịt có chút cam tươi. Khoảng nửa tiếng sau hoa hồng mới rõ trên da mình."]],
    ["Sauvage Eau de Parfum", [1, "Mùi tiêu khá nổi lúc đầu. Mình xịt một lần trước khi đi làm là vừa."]],
    ["Libre Eau de Parfum", [2, "Mình thích nhất lúc hoa cam dịu xuống, còn lại chút ngọt của vani."]],
    ["By the Fireplace", [3, "Mùi khói gợi lửa trại thật, sau đó giống hạt dẻ nướng."]],
    ["Santal 33", [4, "Trên da mình mùi da thuộc nổi hơn mùi gỗ. Rất hợp tối trời se lạnh."]],
    ["Black Orchid", [5, "Thử trên giấy thấy hơi nồng nhưng trên da lại dịu dần và rất ấm."]],
    ["Acqua di Giò", [6, "Đi nắng về vẫn thích ngửi mùi chanh thoảng trên cổ áo."]],
    ["Good Girl", [7, "Lên da mình có mùi ca cao như sô-cô-la đắng. Đi tiệc tối rất hợp."]],
    ["Versace Pour Homme", [8, "Hương sạch, dùng sau khi tập thể thao thấy khá thoải mái."]],
    ["Encre Noire", [9, "Mùi gỗ trầm, không ngọt. Mình thích dùng vào những hôm trời mưa."]],
    ["Le Male Le Parfum", [10, "Vani rõ hơn mình tưởng. Trời lạnh dùng rất hợp."]],
    ["Delina", [11, "Mình thích vị chua của vải xen với hoa hồng. Lúc đầu hơi đậm nên xịt ít thôi."]],
    ["Peony & Blush Suede", [12, "Giống mùi bó mẫu đơn tươi có thêm chút táo. Rất dễ dùng."]],
    ["So Scandal", [13, "Mùi hoa trắng ngọt. Đi ăn tối mình chỉ cần xịt một lần."]],
    ["Replica Autumn Vibes", [14, "Thấy rõ mùi lá ẩm và gỗ, ngửi rất có không khí mùa thu."]],
    ["Replica Beach Walk 30 ml", [15, "Ngửi là nhớ mùi kem chống nắng khi đi biển. Chai nhỏ gọn rất tiện."]],
    ["Terre d’Hermès", [16, "Vỏ cam khô và cỏ hương bài làm mình nghĩ tới mùi đất sau mưa."]],
    ["La Vie Est Belle", [17, "Lúc đầu giống quả lê chín, đến cuối ngày thì mùi vani rõ hơn."]],
    ["Wood Sage & Sea Salt", [18, "Có vị mằn mặn rất nhẹ. Chai nhỏ mang đi biển vừa túi."]],
    ["Black Opium", [19, "Mình thích lớp cà phê sau khoảng mười phút hơn lúc mới xịt."]],
    ["Eros", [20, "Bạc hà khá rõ lúc đầu, sau đó ngọt hơn mình nghĩ."]],
    ["Miss Dior Blooming Bouquet", [21, "Cảm giác như vừa mở một bó mẫu đơn. Đi ăn trưa vẫn rất nhẹ nhàng."]],
    ["Gypsy Water", [22, "Chanh và thông gợi lại chuyến đi Đà Lạt. Lớp cuối ấm nhẹ."]],
    ["Lost Cherry", [23, "Mùi anh đào đậm, hơi giống bánh hạnh nhân. Mình để dành tối đi chơi."]],
    ["Daisy", [24, "Mình chọn vì chiếc nắp hoa, dùng rồi lại mê mùi lá xanh nhất."]],
    ["Replica Sailing Day", [25, "Sáng trời nóng xịt lên rất dễ chịu, không bị ngọt gắt."]],
    ["Toy Boy", [26, "Hoa hồng đi với tiêu khá lạ. Mùi gỗ lên chậm nhưng rất dễ nhận ra."]],
    ["English Pear & Freesia", [27, "Mùi lê giống quả tươi. Mình thích mang chai 30 ml đi công tác."]],
    ["Bal d’Afrique", [28, "Mở đầu khá sáng, sau một lúc có mùi gỗ mềm và hơi phấn."]],
    ["Bright Crystal", [29, "Lựu chua nhẹ và hoa sen mát. Mùi này mình dùng hàng ngày."]],
    ["Light Blue Pour Femme", [30, "Chanh rất tươi, chờ vài phút mới thấy táo xanh. Hợp trời nóng."]],
    ["Dylan Blue Pour Homme", [31, "Ban đầu là bưởi, lúc về nhà vẫn còn chút mùi tiêu trên áo."]],
  ]);
  const names = ['Nguyễn Thảo Vy', 'minh.ng', 'T.K.', 'Phương Anh', 'Bắp Rang', 'trang_98', 'Hoàng Gia Bảo', 'Linh L.', 'Mèo Mun', 'Đức Anh', 'nấm nhỏ', 'Hà My', 'Khoa.N', 'Trần Ngọc Khánh', 'Nắng', 'tuan.tr', 'Mai Chi', 'Vũ Minh Nhật', 'Dâu Tây', 'huyhn', 'B.N.A', 'Minh Quân', 'An Nhiên', 'mây.mây', 'Quỳnh Lê', 'Đỗ Phương Thảo', 'Vinh V.', 'moc_mien', 'Tuấn Kiệt', 'H.P', 'chíp', 'Lê Bảo Ngọc'];
  const snippets = [
    'Mình thử trên cổ tay và đợi tầm 20 phút mới thấy thích hơn lúc đầu.',
    'Có chai chiết 10 ml để thử trước không shop?',
    'Trên áo thì mình vẫn ngửi thấy lúc tan làm, còn trên da nhẹ hơn nhiều.',
    'Mình dùng hai lần xịt là vừa. Ai ngồi phòng kín nên thử một lần trước.',
    'Mình thích lớp hương cuối nhất. Giá mà có thêm bản nhỏ mang đi xa.',
    'Shop có gói quà kèm thiệp viết tay không ạ?',
    'Trên da mình mùi này khá nhẹ, đến trưa mình phải xịt thêm.',
    'Đang phân vân giữa chai này và một mùi cùng hãng. Có thể xin mẫu thử kèm đơn không?',
    'Mình thử vào hai hôm thời tiết khác nhau, ngày mát thấy dễ chịu hơn hẳn.',
    'Mùi này hợp gu của chị mình hơn mình, nhất là sau khoảng một tiếng.',
    'Mình thích kiểu hương chỉ thoảng khi đến gần như vậy.',
    'Có bản dung tích nhỏ hơn để mang trong hành lý xách tay không ạ?'
  ];
  function samples(product) {
    const sample = examples.get(product.name);
    if (!sample) return [];
    const [i, text] = sample;
    const a = (i * 5 + 1) % snippets.length;
    const b = (a + 5) % snippets.length;
    return [text, snippets[a], snippets[b]].map((body, j) => ({
      sample: true, author: names[(i + j * 11) % names.length], body,
      stars: body.endsWith('?') ? null : (j === 0 ? 5 : (i + j) % 3 === 0 ? 3 : 4)
    }));
  }

  const base = 'api/reviews.php';
  const stats = new Map();
  const browserKey = 'sillage_feedback_v1';
  let local = location.protocol === 'file:';
  const current = () => window.SillageAccount?.getCurrentUser();
  const key = () => {
    const slot = 'sillage_author_' + (current()?.id || 'guest');
    let value = localStorage.getItem(slot);
    if (!value) {
      value = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(slot, value);
    }
    return value;
  };
  function summarize(entries) {
    const votes = entries.filter(row => row.stars);
    return { total: entries.length, votes: votes.length, score: votes.reduce((sum, row) => sum + row.stars, 0) / votes.length || 0 };
  }
  function summary(product) {
    const actual = stats.get(product.id);
    if (actual?.total) return actual;
    return { ...summarize(samples(product)), sample: true };
  }
  const saved = () => JSON.parse(localStorage.getItem(browserKey) || '[]');
  function localStats() {
    const rows = saved();
    for (const id of new Set(rows.map(r => r.product))) stats.set(id, summarize(rows.filter(r => r.product === id)));
  }
  async function sync() {
    stats.clear();
    if (!local) {
      try {
        const result = await fetch(base, { cache: 'no-store' });
        if (result.status === 404 || !result.headers.get('Content-Type')?.includes('application/json')) local = true;
        else if (result.ok) (await result.json()).stats.forEach(row => stats.set(row.product, row));
      } catch { /* Keep the catalog usable while offline. */ }
    }
    if (local) localStats();
  }
  const ready = sync();
  async function request(product, data) {
    await ready;
    const owner = key();
    if (local) {
      let rows = saved();
      const belongs = r => r.product === product && r.owner === owner;
      if (data) {
        if (data.id) rows = rows.filter(r => !belongs(r) || r.id !== data.id);
        if (data.action !== 'delete') {
          if (data.stars && rows.some(r => belongs(r) && r.stars)) throw new Error('Hãy sửa đánh giá trước để thay đổi số sao.');
          rows.unshift({ ...data, id: data.id || Date.now(), created: Date.now()/1000, product, owner });
        }
        localStorage.setItem(browserKey, JSON.stringify(rows));
      }
      return rows.filter(r => r.product === product).map(r => ({ ...r, mine: belongs(r) }));
    }
    const options = { headers: { 'X-Sillage-Key': owner }, cache: 'no-store' };
    if (data) {
      options.method = 'POST';
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(data);
    }
    const response = await fetch(base + '?product=' + encodeURIComponent(product), options);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error);
    return payload.entries;
  }

  function node(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function stars(score) {
    const span = node('span','stars','★★★★★');
    span.style.setProperty('--fill', score * 20 + '%');
    span.setAttribute('aria-hidden','true');
    return span;
  }
  function ratingLink(product, detail = false) {
    const link = node('a', 'score-link');
    link.href = (detail ? '' : 'product.html?id=' + encodeURIComponent(product.id)) + '#reviews';
    const { votes, total, score, sample } = summary(product);
    if (votes) {
      link.append(stars(score), node('span', '', score.toFixed(1) + '/5 (' + votes + ')'));
      if (sample) link.append(node('small','demo-label','Mẫu'));
    } else link.textContent = total ? total + ' bình luận' : 'Viết đánh giá';
    return link;
  }

  function mount(product, section, topLink) {
    let entries = [], editing = null, visible = 4;
    const demo = samples(product);
    section.id = 'reviews';
    section.className = 'feedback';
    section.innerHTML = `
      <div class="feedback-heading"><div><h2>Đánh giá và bình luận</h2><div class="score-summary"></div></div>
        <button type="button" class="review-open">Viết đánh giá</button>
      </div>
      <div class="feedback-body">
        <div class="discussion">
          <div class="review-controls"><label><input type="checkbox" class="demo-toggle" checked> Hiện bình luận mẫu</label>
            <select aria-label="Lọc đánh giá">
              <option value="all">Tất cả</option><option value="mine">Của tôi</option>
              <option value="5">5 sao</option><option value="4">4 sao</option><option value="3">3 sao</option>
              <option value="2">2 sao</option><option value="1">1 sao</option><option value="0">Chỉ bình luận</option>
            </select>
          </div>
          <div class="review-rows"></div>
          <button class="review-more" type="button" hidden>Xem thêm bình luận</button>
        </div>
        <form class="review-form">
          <h3>Chia sẻ cảm nhận</h3>
          <label>Tên hoặc biệt danh<input type="text" name="author" required minlength="1" maxlength="50" autocomplete="nickname" placeholder="Tên hiển thị"></label>
          <fieldset><legend>Đánh giá của bạn</legend><div class="review-pick"></div></fieldset>
          <label>Bình luận<textarea name="body" maxlength="1200" rows="4" placeholder="Bạn cảm nhận mùi hương này thế nào?"></textarea></label>
          <p class="review-tip">Bạn có thể chỉ bình luận hoặc chỉ chấm sao.</p>
          <button type="submit" class="send-review">Gửi bình luận</button>
          <button type="button" class="cancel-review" hidden>Hủy chỉnh sửa</button>
          <p role="status"></p>
        </form>
      </div>`;
    const find = selector => section.querySelector(selector);
    const form = find('form'), author = form.elements.author, body = form.elements.body;
    const cancel = find('.cancel-review'), send = find('.send-review'), status = find('[role="status"]');
    const list = find('.review-rows'), filter = find('select'), showDemo = find('.demo-toggle');
    const picker = find('.review-pick');
    const clear = node('button', 'clear-score', 'Bỏ chọn');
    clear.type = 'button';
    author.value = current()?.name || localStorage.getItem('sillage_nickname') || '';
    const radios = [];
    for (let n = 1; n <= 5; n++) {
      const label = node('label', 'pick-star');
      const input = node('input','');
      input.type = 'radio'; input.name = 'stars'; input.value = n;
      input.setAttribute('aria-label', n + ' sao');
      label.append(input, node('span','','★'));
      label.title = n + ' sao';
      radios.push(input);
      picker.append(label);
    }
    picker.append(clear);
    const selected = () => Number(form.elements.stars.value) || null;
    function highlight(value) {
      radios.forEach((r,i) => r.parentElement.classList.toggle('chosen', i < value));
      clear.hidden = !selected();
    }
    function choose(value) {
      radios.forEach(r => r.checked = Number(r.value) === value);
      highlight(value);
    }
    radios.forEach(r => {
      r.parentElement.addEventListener('pointerenter', () => highlight(Number(r.value)));
      r.addEventListener('change', () => highlight(selected()));
    });
    picker.addEventListener('pointerleave', () => highlight(selected()));
    clear.onclick = () => choose(null);
    const focusForm = () => {
      form.scrollIntoView({block:'center'});
      (author.value ? body : author).focus({preventScroll:true});
    };
    find('.review-open').onclick = focusForm;
    function edit(row) {
      editing = row || null;
      if (row) author.value = row.author;
      body.value = row?.body || '';
      choose(row?.stars || null);
      const alreadyRated = entries.some(r => r.mine && r.stars && r.id !== editing?.id);
      find('fieldset').hidden = alreadyRated;
      find('.review-tip').textContent = (alreadyRated ? 'Để đổi số sao, chọn Sửa ở đánh giá của bạn.' : 'Bạn có thể chỉ bình luận hoặc chỉ chấm sao.') +
        (local ? ' Bản xem trước này chỉ lưu trên trình duyệt của bạn.' : '');
      cancel.hidden = !row;
      send.textContent = row ? 'Lưu thay đổi' : 'Gửi bình luận';
      status.textContent = '';
      if (row) focusForm();
    }
    cancel.onclick = () => edit(null);


    function rowView(row) {
      const item = node('article','review-row');
      const meta = node('div','review-meta');
      const initials = row.author.split(/\s+/).slice(-2).map(w => Array.from(w)[0]).join('').toUpperCase();
      const avatar = node('span','avatar', initials);
      avatar.setAttribute('aria-hidden','true');
      const copy = node('div','review-content');
      meta.append(node('strong','', row.author));
      if (row.sample) meta.append(node('small','demo-label','Mẫu'));
      else {
        if (row.mine) meta.append(node('small','demo-label','Bạn'));
        meta.append(node('time','',new Date(row.created * 1000).toLocaleDateString('vi-VN')));
      }
      copy.append(meta);
      if (row.stars) {
        const score = node('div','row-score');
        score.append(stars(row.stars), node('small','',row.stars + '/5'));
        copy.append(score);
      }
      if (row.body) copy.append(node('p','',row.body));
      if (row.mine) {
        const change = node('button','review-edit','Sửa');
        const remove = node('button','review-remove','Xóa');
        change.onclick = () => edit(row);
        remove.onclick = () => {
          if (confirm('Xóa phản hồi của bạn?')) save({ action:'delete', id:row.id }, 'Đã xóa phản hồi.');
        };
        copy.append(change, remove);
      }
      item.append(avatar,copy);
      return item;
    }
    function render() {
      const rows = (showDemo.checked ? entries.concat(demo) : entries).filter(row =>
        filter.value === 'all' || (filter.value === 'mine' ? row.mine : Number(row.stars) === Number(filter.value)));
      list.replaceChildren(...rows.slice(0, visible).map(rowView));
      if (!rows.length) list.append(node('p','no-reviews','Chưa có phản hồi phù hợp.'));
      find('.review-more').hidden = rows.length <= visible;
      const summaryBox = find('.score-summary');
      const { score, votes, total } = summarize(entries);
      summaryBox.replaceChildren();
      if (votes) summaryBox.append(node('strong','', score.toFixed(1) + '/5'), stars(score));
      summaryBox.append(node('span','', total ? votes + ' lượt chấm sao · ' + total + ' phản hồi' : 'Chưa có đánh giá từ người dùng.'));
      if (showDemo.checked && demo.length) summaryBox.append(node('small','','Bình luận mẫu không tính vào điểm đánh giá.'));
    }
    find('.review-more').onclick = () => { visible += 5; render(); };
    filter.onchange = showDemo.onchange = () => { visible = 4; render(); };
    showDemo.parentElement.hidden = !demo.length;
    let saving = false;
    async function save(data, message) {
      if (saving) return;
      saving = true;
      send.disabled = true;
      status.textContent = data ? 'Đang lưu…' : 'Đang tải…';
      try {
        entries = await request(product.id,data);
        stats.set(product.id,summarize(entries));
        const next = ratingLink(product,true);
        topLink.replaceWith(next);
        topLink = next;
        if (data?.author && !current()) localStorage.setItem('sillage_nickname', data.author);
        filter.value = 'all';
        visible = 4;
        render();
        if (data) edit(null);
        else {
          const draft = body.value, picked = selected();
          edit(null);
          body.value = draft;
          if (!find('fieldset').hidden) choose(picked);
        }
        status.textContent = message;
        if (data?.author && matchMedia('(max-width: 760px)').matches) list.scrollIntoView({block:'center'});
      } catch (error) {
        status.textContent = error.message.startsWith('Bạn ') || error.message.startsWith('Hãy ') ?
          error.message : 'Chưa kết nối được với kho đánh giá. Vui lòng thử lại.';
      } finally {
        saving = false;
        send.disabled = false;
      }
    }
    form.onsubmit = event => {
      event.preventDefault();
      const data = {author:author.value.trim(), body:body.value.trim(), stars:selected()};
      if (!data.author || (!data.body && !data.stars)) {
        status.textContent = 'Hãy nhập tên và viết bình luận hoặc chọn số sao.';
        return;
      }
      if (editing) data.id = editing.id;
      save(data, editing ? 'Đã lưu thay đổi.' : 'Cảm ơn bạn đã chia sẻ!');
    };
    choose(null);
    render();
    save(null, '').then(() => {
      if (location.hash === '#reviews') section.scrollIntoView();
    });
  }
  window.SillageReviews = { mount, ratingLink, summary, ready, sync };
})();

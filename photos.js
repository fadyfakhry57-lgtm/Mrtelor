// إضافة الصور على نظام Mr.tailor القديم
(function () {
  var admin = typeof viewCustPhoto === 'function', cache = {};
  function get(id) {
    if (!cache[id]) {
      var o = admin ? { action: 'cust_photo', pass: pass, id: id } : { action: 'cust_photo', branch: B, code: C, id: id };
      cache[id] = call(o).then(function (r) { if (!r.data) throw 0; return r.data; });
      cache[id].catch(function () { delete cache[id]; });
    }
    return cache[id];
  }
  function img(id, size) {
    var m = document.createElement('img');
    m.style.cssText = 'width:' + size + 'px;height:' + size + 'px;object-fit:cover;border-radius:8px;margin:0 6px;float:left';
    m.onclick = function () { if (!m.src) return; $('photoTitle').textContent = 'الصورة'; $('photoSt').textContent = ''; $('photoImg').src = m.src; $('photoImg').style.display = 'block'; $('photoModal').style.display = 'flex'; };
    get(id).then(function (u) { m.src = u; }, function () { m.alt = 'تعذر تحميل الصورة'; });
    return m;
  }
  function shrink(file, done) {
    var i = new Image();
    i.onload = function () {
      var u, t = [[640, 0.65], [520, 0.5], [400, 0.4]];
      for (var k = 0; k < t.length; k++) {
        var s = Math.min(1, t[k][0] / Math.max(i.width, i.height)), c = document.createElement('canvas');
        c.width = i.width * s; c.height = i.height * s;
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        u = c.toDataURL('image/jpeg', t[k][1]);
        if (u.length < 45000) break;
      }
      done(u);
    };
    i.onerror = function () { toast('الصورة لم تُقرأ'); };
    i.src = URL.createObjectURL(file);
  }
  function uploadButton(send) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'b sm gold w'; b.textContent = '📷 إضافة / تغيير صورة';
    b.onclick = function () {
      var f = document.createElement('input');
      f.type = 'file'; f.accept = 'image/*';
      f.onchange = function () { if (f.files[0]) shrink(f.files[0], function (u) { toast('جاري حفظ الصورة...'); send(u).catch(function () { toast('الصورة لم تُحفظ'); }); }); };
      f.click();
    };
    return b;
  }
  function each(sel, fn) {
    document.querySelectorAll(sel).forEach(function (el) { if (!el.dataset.ph) { el.dataset.ph = 1; fn(el, el.getAttribute('onclick')); } });
  }
  function scan() {
    // صورة قطعة العميل جنب بياناتها
    each('button[onclick^="viewPhoto("],button[onclick^="viewCustPhoto("]', function (b, code) {
      var card = b.closest('.card'), id = code.split("'")[1];
      card.insertBefore(img(id, 90), card.firstChild);
      b.style.display = 'none';
    });
    if (!admin) return;
    each('button[onclick^="custEdit("]', function (b, code) {
      var id = code.split("'")[1];
      b.parentNode.appendChild(uploadButton(function (u) {
        return call({ action: 'cust_update', pass: pass, id: id, f: {}, photo: u }).then(function (r) {
          if (!r.photoSaved) throw 0;
          delete cache[id]; toast('✅ تم حفظ الصورة'); loadCust();
        });
      }));
    });
    // صور المنتجات
    each('#tbl button[onclick^="openEdit("]', function (b, code) {
      var it = db.items[Number(code.match(/\d+/)[0])], id = 'IT_' + it.iid;
      if (it.hasPhoto) b.closest('tr').cells[1].appendChild(img(id, 50));
      b.parentNode.appendChild(uploadButton(function (u) {
        return call({ action: 'item_photo', pass: pass, id: id, photo: u }).then(function (r) {
          if (!r.ok) throw 0;
          it.hasPhoto = 1; delete cache[id]; save('صورة صنف: ' + it.name); renderStock(); toast('✅ تم حفظ الصورة');
        });
      }));
    });
  }
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();

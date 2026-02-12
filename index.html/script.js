/* تصميمك - JavaScript مختصر */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const S={
  cart:JSON.parse(localStorage.cart||'{"items":[],"total":0}'),
  custom:JSON.parse(localStorage.custom||'{"items":[],"total":0}'),
  lang:localStorage.lang||'ar',
  theme:localStorage.darkMode==='true',
  font:localStorage.fontSize||'medium',
  curr:localStorage.currency||'SAR'
};
const P=[
  {id:1,name:"تيشيرت مطبوع",price:25},
  {id:2,name:"كوب شخصي",price:15},
  {id:3,name:"دفتر ملاحظات",price:10},
  {id:4,name:"دعوة شخصية",price:5},
  {id:5,name:"مفرش طاولة",price:30},
  {id:6,name:"كيس طباعة",price:8},
  {id:7,name:"ملصق",price:3},
  {id:8,name:"لوحة مكتبية",price:20}
];
const R={SAR:1,USD:3.75,EUR:4.2,EGP:0.2,AED:1.02};

const fmt=p=>`${(p/R[S.curr]).toFixed(2)} ${S.curr}`;
const save=(k,v)=>localStorage[k]=JSON.stringify(v);

const show=id=>{
  $$('.page,.package-content.page').forEach(p=>p.style.display='none');
  const t=$('#'+id);
  if(t){
    t.style.display='block';
    $$('.nav-link').forEach(l=>l.classList.remove('active'));
    const a=$(`.nav-link[data-target="${id}"]`);
    if(a)a.classList.add('active');
    scrollTo(0,0);
  }
};

const updCart=()=>{
  const c=$('#cart-items'),t=$('#cart-total'),f=$('#final-total'),e=$('#empty-cart-message'),n=$('#cart-count');
  if(n)n.textContent=S.cart.items.length;
  if(!c)return;
  c.innerHTML='';
  if(!S.cart.items.length){
    if(e){e.style.display='block';c.appendChild(e);}
    if(t)t.textContent=`0 ${S.curr}`;
    if(f)f.textContent=`0 ${S.curr}`;
    return;
  }
  if(e)e.style.display='none';
  S.cart.items.forEach((it,i)=>{
    const d=document.createElement('div');
    d.className='cart-item';
    d.innerHTML=`<div class="cart-item-info"><strong>${it.name}</strong><div class="cart-item-type">${it.type||''}</div></div><div class="cart-item-actions"><div class="cart-item-price">${fmt(it.price)}</div><button class="remove-item" data-i="${i}">حذف</button></div>`;
    c.appendChild(d);
  });
  $$('.remove-item').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i;
    S.cart.total-=S.cart.items[i].price;
    S.cart.items.splice(i,1);
    save('cart',S.cart);
    updCart();
  });
  if(t)t.textContent=fmt(S.cart.total);
  if(f)f.textContent=fmt(S.cart.total);
};

const add=it=>{
  S.cart.items.push(it);
  S.cart.total+=it.price;
  save('cart',S.cart);
  updCart();
  alert(`تمت إضافة ${it.name} للسلة`);
};

const updCustom=()=>{
  const l=$('#selected-products'),t=$('#total-price');
  if(!l||!t)return;
  l.innerHTML='';
  S.custom.items.forEach((it,i)=>{
    const li=document.createElement('li');
    li.innerHTML=`${it.name} - ${fmt(it.price)}`;
    const r=document.createElement('button');
    r.className='remove-custom-item';
    r.textContent='إزالة';
    r.onclick=()=>{
      S.custom.total-=S.custom.items[i].price;
      S.custom.items.splice(i,1);
      save('custom',S.custom);
      updCustom();
    };
    li.appendChild(r);
    l.appendChild(li);
  });
  const a=t.querySelector('.total-amount'),c=t.querySelector('.total-currency');
  if(a&&c){
    a.textContent=(S.custom.total/R[S.curr]).toFixed(2);
    c.textContent=S.curr;
  }
};

const updPrices=()=>{
  $$('.product-price[data-price]').forEach(e=>e.textContent=fmt(+e.dataset.price));
  $$('.price[data-original-price]').forEach(e=>{
    const p=+e.dataset.originalPrice,a=e.querySelector('.price-amount'),c=e.querySelector('.price-currency');
    if(a&&c){a.textContent=(p/R[S.curr]).toFixed(2);c.textContent=S.curr;}
  });
  updCart();
  updCustom();
};

document.addEventListener('DOMContentLoaded',()=>{
  // التنقل
  $$('a[data-target],button[data-target]').forEach(l=>l.onclick=e=>{
    e.preventDefault();
    const t=l.dataset.target;
    if(t)show(t);
  });
  if($('#cart-back'))$('#cart-back').onclick=()=>show('home');
  $$('.back-btn').forEach(b=>b.onclick=()=>show('packages'));
  show('home');

  // المنتجات
  $$('.add-product').forEach(b=>b.onclick=()=>add({
    name:b.dataset.name,
    price:+b.dataset.price,
    type:'product'
  }));

  // الحزم
  $$('.package-details-btn').forEach(b=>b.onclick=e=>{
    e.preventDefault();
    show(b.dataset.target);
  });
  $$('.add-package-to-cart').forEach(b=>b.onclick=()=>add({
    name:b.dataset.packageName,
    price:+b.dataset.packagePrice,
    type:'package'
  }));
  $$('.package[data-package-name]').forEach(p=>{
    if(p.id==='custom-package')return;
    const a=document.createElement('button');
    a.className='add-to-cart btn-primary';
    a.textContent='إضافة للسلة';
    a.style.marginTop='1rem';
    a.onclick=()=>add({
      name:p.dataset.packageName,
      price:+p.dataset.packagePrice,
      type:'package'
    });
    p.querySelector('.package-details-btn')?.insertAdjacentElement('beforebegin',a);
  });

  // الحزمة المخصصة
  const cb=$('#create-custom-package'),fb=$('#finalize-package');
  if(cb)cb.onclick=e=>{
    e.preventDefault();
    $$('.package-content.page').forEach(el=>el.style.display='none');
    const d=$('#custom-package-details');
    if(d)d.style.display='block';
    const c=$('#all-products');
    if(c&&!c.hasChildNodes()){
      c.innerHTML='<h4>المنتجات المتاحة</h4>';
      P.forEach(p=>{
        const d=document.createElement('div');
        d.className='product-item';
        d.innerHTML=`<span>${p.name} - ${fmt(p.price)}</span>`;
        const a=document.createElement('button');
        a.className='add-custom-product';
        a.textContent='إضافة';
        a.onclick=()=>{
          S.custom.items.push({name:p.name,price:p.price});
          S.custom.total+=p.price;
          save('custom',S.custom);
          updCustom();
        };
        d.appendChild(a);
        c.appendChild(d);
      });
    }
    updCustom();
  };
  if(fb)fb.onclick=()=>{
    if(!S.custom.items.length){alert('أضف منتجات أولاً');return;}
    add({
      name:`حزمة مخصصة (${S.custom.items.length} منتجات)`,
      price:S.custom.total,
      type:'custom-package'
    });
    S.custom={items:[],total:0};
    save('custom',S.custom);
    updCustom();
    $('#custom-package-details').style.display='none';
  };

  // نموذج التواصل
  const cf=$('#contact-form');
  if(cf)cf.onsubmit=e=>{
    e.preventDefault();
    const n=$('#name').value.trim();
    if(n){alert(`شكراً ${n}! تم إرسال رسالتك`);cf.reset();}
  };

  // الإعدادات
  const ls=$('#language-select'),cs=$('#currency-select'),fs=$('#font-size-select'),dt=$('#dark-mode-toggle');
  if(ls){
    ls.value=S.lang;
    ls.onchange=()=>{
      S.lang=ls.value;
      localStorage.lang=ls.value;
      document.documentElement.lang=ls.value;
      document.documentElement.dir=ls.value==='ar'?'rtl':'ltr';
    };
  }
  if(cs){
    cs.value=S.curr;
    cs.onchange=()=>{
      S.curr=cs.value;
      localStorage.currency=cs.value;
      updPrices();
    };
  }
  if(fs){
    fs.value=S.font;
    fs.onchange=()=>{
      S.font=fs.value;
      localStorage.fontSize=fs.value;
      document.body.className=`${fs.value}-font`;
    };
  }
  if(dt){
    dt.checked=S.theme;
    dt.onchange=()=>{
      S.theme=dt.checked;
      localStorage.darkMode=dt.checked;
      document.body.classList.toggle('dark-mode',dt.checked);
    };
  }

  // تطبيق الإعدادات
  document.documentElement.lang=S.lang;
  document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
  document.body.className=`${S.font}-font`;
  if(S.theme)document.body.classList.add('dark-mode');

  // الدفع
  const pm=$('#payment-modal'),pc=$('.close-modal'),pf=$('#payment-form');
  $$('.payment-btn').forEach(b=>b.onclick=()=>{
    const m=b.dataset.method,t=$('#payment-modal-title');
    if(t)t.textContent=m==='paypal'?'الدفع عبر PayPal':m==='visa'?'الدفع ببطاقة فيزا':'الدفع عند الاستلام';
    $$('.payment-fields').forEach(f=>f.style.display='none');
    const f=$(`#${m}-fields`);
    if(f)f.style.display='block';
    if(pm){pm.style.display='flex';document.body.style.overflow='hidden';}
  });
  const close=()=>{if(pm){pm.style.display='none';document.body.style.overflow='auto';}};
  if(pc)pc.onclick=close;
  if(pm)pm.onclick=e=>{if(e.target===pm||e.target.classList.contains('modal-overlay'))close();};
  if(pf)pf.onsubmit=e=>{
    e.preventDefault();
    alert('تم إرسال الطلب بنجاح!');
    close();
    pf.reset();
    S.cart={items:[],total:0};
    save('cart',S.cart);
    updCart();
  };
  const ck=$('#checkout-btn');
  if(ck)ck.onclick=()=>{
    if(!S.cart.items.length){alert('السلة فارغة');return;}
    if(pm){pm.style.display='flex';document.body.style.overflow='hidden';}
  };

  updCart();
  updPrices();
  console.log('✅ جاهز');
});
})();

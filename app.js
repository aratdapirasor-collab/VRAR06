
const scene = document.querySelector('a-scene');

const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const foodTarget = document.querySelector('#food-target');

const catMotion = document.querySelector('#cat-motion');
const powerRing = document.querySelector('#power-ring');

const magicAura = document.querySelector('#magic-aura');
const magicCrystal = document.querySelector('#magic-crystal');
const smokeEffect = document.querySelector('#smoke-effect');

const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const foodStatus = document.querySelector('#food-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');

const state = {
  catSeen: false,
  itemSeen: false,
  foodSeen: false
};

let powered = false;
let transformed = false;

// ตรวจสอบว่าเจอแมวและปลา
function shouldPowerCat() {
  return state.catSeen && state.itemSeen;
}

// ตรวจสอบว่าเจอครบทั้ง 3 การ์ด
function shouldTransformCat() {
  return shouldPowerCat() && state.foodSeen;
}

function render() {
  const nextPowered = demoMode
    ? state.catSeen && state.itemSeen
    : shouldPowerCat();

  const nextTransformed = shouldTransformCat();

  // แสดงสถานะการ์ด
  catStatus.textContent =
    state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  itemStatus.textContent =
    state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  foodStatus.textContent =
    state.foodSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  // เปิดและปิดพลังแมว
  if (nextPowered !== powered) {
    powered = nextPowered;

    powerRing.setAttribute('visible', powered);

    if (powered) {
      catMotion.setAttribute('animation__power', {
        property: 'position',
        from: '0 0 0',
        to: '0 0.12 0',
        dur: 420,
        dir: 'alternate',
        loop: true,
        easing: 'easeInOutSine'
      });
    } else {
      catMotion.removeAttribute('animation__power');
      catMotion.setAttribute('position', '0 0 0');
    }
  }

  // แปลงร่างเมื่อเจอครบ 3 ใบ
  if (nextTransformed !== transformed) {
    transformed = nextTransformed;

    // แสดงแสงออร่า คริสตัล และควัน
    magicAura.setAttribute('visible', transformed);
    magicCrystal.setAttribute('visible', transformed);
    smokeEffect.setAttribute('visible', transformed);

    if (transformed) {
      // หมุนคริสตัล
      magicCrystal.setAttribute('animation__spin', {
        property: 'rotation',
        to: '0 360 0',
        dur: 2000,
        loop: true,
        easing: 'linear'
      });
    } else {
      magicCrystal.removeAttribute('animation__spin');
    }
  }

  // แสดงข้อความ
  if (transformed) {
    message.textContent = '✨ แมวแปลงร่างเป็น Magic Cat แล้ว!';
  } else if (powered) {
    message.textContent = 'แมวได้รับพลังแล้ว! รอการ์ดคริสตัล';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็มปลา';
  } else if (state.itemSeen) {
    message.textContent = 'พบปลาแล้ว รอการ์ดแมว';
  } else {
    message.textContent = 'ส่องการ์ดแมว ปลา หรือคริสตัล';
  }
}

// ตรวจจับการ์ดแต่ละใบ
function watchTarget(target, key) {
  if (!target) {
    console.error('ไม่พบ Target:', key);
    return;
  }

  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });

  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

// เชื่อมต่อการ์ดทั้ง 3 ใบ
watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(foodTarget, 'foodSeen');

scene.addEventListener('arReady', render);

scene.addEventListener('arError', () => {
  message.textContent =
    'เปิด AR ไม่ได้ · ตรวจสอบกล้องและไฟล์ .mind';
});

// ตรวจสอบ HTTPS
if (!window.isSecureContext) {
  message.textContent =
    'เปิดผ่าน HTTPS เพื่อใช้งานกล้อง';
}

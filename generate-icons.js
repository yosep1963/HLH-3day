// PNG 아이콘 생성 스크립트 (HLH Day 3 PWA)
// 실행: node generate-icons.js
// 의존성: SOFA 프로젝트에 설치된 sharp 모듈을 재사용한다 (로컬 설치 불필요).

const fs = require('fs');
const path = require('path');
const Module = require('module');

// SOFA의 node_modules를 require 검색 경로에 추가
const sofaModules = 'D:/Claude_Workspace/SOFA/node_modules';
if (fs.existsSync(sofaModules) && !Module.globalPaths.includes(sofaModules)) {
  Module.globalPaths.push(sofaModules);
}

async function generateIcons() {
  let sharp;
  try {
    sharp = require(path.join(sofaModules, 'sharp'));
  } catch (e) {
    try { sharp = require('sharp'); }
    catch (e2) {
      console.error('sharp 모듈을 찾을 수 없습니다.');
      console.error('SOFA 폴더에 sharp가 설치되어 있는지 확인하거나 `npm install sharp` 실행 후 다시 시도하세요.');
      console.error(e2.message);
      process.exit(1);
    }
  }

  // iOS는 apple-touch-icon용 180을 요구. Android 표준 + maskable용 풀 세트.
  const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512];
  const svgPath = path.join(__dirname, 'deploy', 'icons', 'icon.svg');
  const outputDir = path.join(__dirname, 'deploy', 'icons');
  const svgBuffer = fs.readFileSync(svgPath);

  console.log('HLH Day 3 PWA 아이콘 생성 중...\n');

  for (const size of sizes) {
    const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);
    await sharp(svgBuffer).resize(size, size).png().toFile(outputPath);
    console.log(`✓ icon-${size}x${size}.png`);
  }

  // Apple touch icon은 검색이 쉽도록 표준 파일명도 별도로 복사
  fs.copyFileSync(
    path.join(outputDir, 'icon-180x180.png'),
    path.join(outputDir, 'apple-touch-icon.png')
  );
  console.log('✓ apple-touch-icon.png (180x180 복사본)');

  console.log('\n완료. deploy/icons/ 폴더 확인.');
}

generateIcons().catch((err) => {
  console.error(err);
  process.exit(1);
});

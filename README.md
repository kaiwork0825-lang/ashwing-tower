# 잿날개의 탑 · Ashwing Tower

[게임 시작하기](https://kaiwork0825-lang.github.io/ashwing-tower/)　·　[플레이 안내](플레이-안내.txt)　·　[이전 공개판](https://kaiwork0825-lang.github.io/ashwing-tower/classic.html)

불씨골에 사흘째 재가 내립니다. 동료를 모아 숲과 광산을 지나고, 세 유물에 얽힌 단서를 찾아 잿빛 탑의 용에게 도전하세요.

![불씨골의 첫 의뢰와 선택지](미리보기/모험의-첫장.png)

## 첫 모험

- **새 모험**에서 1~4명의 영웅을 고릅니다. 온라인 협동은 같은 버전의 게임에서 방장이 만든 여섯 자리 방 코드로 참여합니다.
- **← → 또는 A D**로 걷고, 가까운 곳에 상호작용 버튼이 나타나면 **Space 또는 E**로 조사합니다. 전투 후에는 상자까지 걸어가 전리품을 챙기세요.
- **1~7**로 행동을 고릅니다. 성공 범위를 확인한 뒤 주사위를 끌어 던지거나 **Space**를 누르세요. 적의 공격과 피해는 자동으로 굴립니다.
- **가방**에서 장비를 비교하고 착용할 수 있습니다. 대장장이 그란의 강화 탭에서 비용과 성공, 보존, 하락, 파괴 확률을 확인하세요.
- **지도**에서 방문한 지역으로 이동합니다. **일지**에는 의뢰와 여정이 기록됩니다. 휴대폰에서는 책이 세로 한 장으로 바뀝니다.

![세계 지도와 지역별 이동 경로](미리보기/세계-지도.png)

## 저장과 실행

이 브라우저에 모험 한 개가 자동 저장됩니다. 온라인에서는 방장이 진행 상황을 저장합니다. 이전 공개판은 저장 형식이 달라 **이전판 이어하기**로 분리했습니다. 이전 모험을 플레이한 브라우저에서 [이전판](https://kaiwork0825-lang.github.io/ashwing-tower/classic.html)을 여세요.

오프라인에서는 `public/index.html` 하나를 Chrome이나 Edge로 열면 됩니다. 로컬 v3.2에서 진행한 모험은 같은 경로와 브라우저에서 이어갈 수 있습니다. PC의 파일과 웹사이트 사이에 저장 기록이 동기화되지는 않습니다.

## 빌드와 테스트

Python 3.9 이상에서 별도 패키지 없이 빌드합니다. GitHub Pages에는 루트의 `index.html`을 사용합니다. `classic.html`은 이전 버전을 보존한 파일입니다.

```sh
python src/build.py
python src/build.py --check
node tests/campaign.cjs
node tests/forge.cjs
```

화면, 캠페인 완주, 협동 연결 검사는 Chrome과 Node.js를 사용합니다.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.0 peer@1.0.2
node tests/book.cjs
node tests/browser.cjs
node tests/shop.cjs
node tests/forge-browser.cjs
node tests/playthrough.cjs
node tests/network.cjs
```

게임의 픽셀 배경, 캐릭터, 책 장식, 지도와 음악은 코드로 만듭니다. Galmuri11 및 Galmuri11 Bold의 [SIL Open Font License](src/LICENSE.txt)와 PeerJS의 [MIT 라이선스](src/peerjs.min.js)를 배포본에 포함했습니다.

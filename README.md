# Baram Web RPG (Project Game1)

바람의나라 스타일의 2D 웹 RPG 게임입니다. HTML5 Canvas와 JavaScript로 제작되었습니다.

## 실행 방법 (How to Run)

이 게임은 ES Module을 사용하므로, 단순히 파일을 열면 브라우저 보안 정책(CORS)으로 인해 실행되지 않을 수 있습니다. 아래 방법 중 하나로 로컬 서버를 실행해주세요.

### 방법 1: Python 사용 (추천)
CMD 또는 터미널에서 프로젝트 폴더(`E:\project\game1`)로 이동 후 실행:
```bash
python -m http.server
```
그 후 브라우저에서 `http://localhost:8000` 접속.

### 방법 2: Node.js (npx) 사용
```bash
npx serve .
```

## 조작 방법 (Controls)

### PC
*   **이동:** 방향키 (Arrow Keys)
*   **공격:** Space Bar
*   **스킬:** Z 키 (강력한 일격)

### Mobile
*   **이동:** 화면 좌측 하단 가상 D-Pad
*   **공격/스킬:** 화면 우측 하단 버튼

## 게임 특징
*   **직업:** 전사(Warrior)로 시작 (소스코드 `src/game.js`에서 변경 가능)
*   **성장:** 몬스터(다람쥐, 토끼) 사냥 -> 경험치 획득 -> 레벨업 (스탯 상승)
*   **전투:** 그리드 기반의 전방 타격 시스템.

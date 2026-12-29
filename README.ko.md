# Seallar Design System

**OnSeallar 화이트라벨 계약 고객 전용** · [English](README.md)

송금 카드와 상세 화면, 색상과 크기 토큰, 아이콘 20개, 일러스트 60개, 읽기 전용 A2UI 예제를 한 패키지로 제공합니다. 사용 범위는 체결한 화이트라벨 계약을 따릅니다. [사용 조건](LICENSE)과 [구성 요소 고지](NOTICES.txt)를 확인하세요. 소스와 설치 파일, 개발용 프리뷰를 공개하지 마세요.

## 설치와 사용

접근 권한이 부여된 계정에서 `npm install --save-exact @seallar/design-system@0.1.0`을 실행하세요. 인증 정보는 코드, 브라우저 번들, 저장소에 넣지 마세요.

[영문 예제](README.md#render-a-sample)에서 HTML 파일명을 `example.ko.html`로 바꾸면 한국어 카드가 표시됩니다. 호스트마다 카드 하나를 연결하고, 교체하기 전에 `unmount()`를 호출하세요. 신뢰된 정적 예제에만 HTML 삽입을 사용하세요. 고객 정보나 모델 응답을 HTML에 넣어서는 안 됩니다.

- `data-sds-theme`은 blue, yellow, pine, graphite, plum을 지원합니다. `data-sds-mode`에 light 또는 dark를 지정하고, 기기 설정을 따를 때는 이 속성을 생략하세요.
- [매니페스트](manifest.json)에서 10개 테마 토큰, 아이콘, 그림, 한국어·영어·일본어·중국어 간체와 번체 예제를 찾을 수 있습니다. 로고 크기는 배치용 값입니다. 고객사 로고와 동적 테마 생성기는 포함하지 않습니다.
- 표시 금액과 네트워크 ID, 주소 원문을 보존하세요. A2UI 예제는 합성 거래를 보여줍니다. 거래 원본 확인과 승인은 신뢰된 OnSeallar에서만 진행합니다. 예제에는 실제 서명, 송금, 외부 호출 기능이 없습니다.

저장소에서 `node --test`로 검증하고 `node scripts/preview.mjs`로 오프라인 `preview.html`을 생성할 수 있습니다. 고객 계정에는 계약 범위의 패키지 읽기 권한만 부여합니다.

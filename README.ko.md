# Seallar Design System

**Seallar Labs** · [English](https://github.com/seallar-labs/design-system/blob/v0.1.1/README.md) · [npm](https://www.npmjs.com/package/@seallar/design-system) · [릴리스](https://github.com/seallar-labs/design-system/releases)

같은 송금 정보를 라이트·다크 테마에서 비교하고, 상세 화면에서 금액과 네트워크, 수취 주소 원문을 확인할 수 있습니다. 색상과 크기 토큰, 아이콘 20개, 일러스트 60개, 5개 언어의 읽기 전용 A2UI 예제를 제공합니다.

**이용 조건**　누구나 패키지를 내려받아 살펴보고 포함된 예제를 로컬에서 실행할 수 있습니다. 제품이나 서비스에 적용하려면 OnSeallar 화이트라벨 서면 계약이 필요합니다. [라이선스](https://github.com/seallar-labs/design-system/blob/v0.1.1/LICENSE)와 [구성 요소 고지](https://github.com/seallar-labs/design-system/blob/v0.1.1/NOTICES.txt)를 확인하세요.

[![같은 송금을 라이트·다크 테마로 비교한 화면](https://raw.githubusercontent.com/seallar-labs/design-system/v0.1.1/docs/preview-ko.png)](https://github.com/seallar-labs/design-system/releases/download/v0.1.1/seallar-design-system-preview-0.1.1.zip)

## 설치와 사용

공개 npm 레지스트리에서 `npm install --save-exact @seallar/design-system@0.1.1`을 실행하세요. GitHub 로그인은 필요하지 않습니다.

[영문 예제](https://github.com/seallar-labs/design-system/blob/v0.1.1/README.md#render-a-sample)에서 HTML 파일명을 `example.ko.html`로 바꾸면 한국어 카드가 표시됩니다. 호스트마다 카드 하나를 연결하고, 교체하기 전에 `unmount()`를 호출하세요. 신뢰된 정적 예제에만 HTML 삽입을 사용하세요. 고객 정보나 모델 응답을 HTML에 넣어서는 안 됩니다.

- `data-sds-theme`은 blue, yellow, pine, graphite, plum을 지원합니다. `data-sds-mode`에 light 또는 dark를 지정하고, 기기 설정을 따를 때는 이 속성을 생략하세요.
- [매니페스트](manifest.json)에서 10개 테마 토큰, 아이콘, 그림, 한국어·영어·일본어·중국어 간체와 번체 예제를 찾을 수 있습니다. 로고 크기는 배치용 값입니다. 고객사 로고와 동적 테마 생성기는 포함하지 않습니다.
- 표시 금액과 네트워크 ID, 주소 원문을 보존하세요. A2UI 예제는 합성 거래를 보여줍니다. 거래 원본 확인과 승인은 신뢰된 OnSeallar에서만 진행합니다. 예제에는 실제 서명, 송금, 외부 호출 기능이 없습니다.

저장소에서 `node --test`로 검증하고 `node scripts/preview.mjs`로 오프라인 `preview.html`을 생성할 수 있습니다.

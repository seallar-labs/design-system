# Seallar Design System

**SDS 0.9.0** · [날짜·시각 입력](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/controls.md) · [다른 시간대 표시](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/chronology.md) · [주소 탭 복사](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/identity.md) · [토스트](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/toast.md)

DateTimeField는 날짜와 월을 그대로 유지합니다. 고정된 업무 시각에 AlternateTime을 함께 표시하려면 같은 시점과 사용자의 시간대를 전달하고 `kit/chronology.css`를 불러오세요. 주소 탭 복사는 `copyMode="tap"`으로 켭니다. 앱이 원문 복사에 성공하면 `showToast`로 알려 주세요. 복사 알림에는 `kit/toast.css`와 `kit/motion.css`가 필요합니다.

[Disclosure, Notice, StateBlock](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/patterns.md) · [ListRow](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/list-row.md) · [FinancialValue](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/financial-value.md)

[시각·남은 시간·거래 단계](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/chronology.md) · [입력 오류·선택 행·시트 제목](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/controls.md) · [EVM·Solana 주소와 복사](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/identity.md)

실행 단계와 원장 정산이 별도로 보고되면 `ProgressSteps`의 `mode="parallel"`로 각 상태를 표시하세요. Solana 소유자와 토큰 수취 계정은 각각의 전체 원문과 복사 동작을 제공합니다. 시각과 진행 단계에는 `kit/chronology.css`를 불러오세요.

[FilterButton + FilterChip](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/filters.md) · [SegmentedControl](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/segmented.md) · [DetailRow](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/detail-row.md) · [Timeline](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/timeline.md)

React 19 앱에서는 기존 `createElement`로 위 구성 요소를 한 번 연결하세요. 테마, 공통 컨트롤, 화면 구성, 모션 CSS 다음에 필요한 모듈의 CSS를 불러옵니다. 표시할 금액과 단위, 이벤트 순서, 상태와 허용된 행동은 앱이 결정합니다.

[금액 표시](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/amount.md) · [업무 헤더](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/navigation.md)

[주소·자산 표시](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/identity.md) · [공통 입력과 시트](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/controls.md) · [터치·모션](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/motion.md)

**Seallar Labs** · [English](https://github.com/seallar-labs/design-system/blob/v0.9.0/README.md) · [npm](https://www.npmjs.com/package/@seallar/design-system) · [릴리스](https://github.com/seallar-labs/design-system/releases)

같은 송금 정보를 라이트·다크 테마에서 비교하고, 상세 화면에서 금액과 네트워크, 수취 주소 원문을 확인할 수 있습니다. 색상과 크기 토큰, 아이콘 20개, 일러스트 60개, 5개 언어의 읽기 전용 A2UI 예제를 제공합니다.

**이용 조건**　누구나 패키지를 내려받아 살펴보고 포함된 예제를 로컬에서 실행할 수 있습니다. 제품이나 서비스에 적용하려면 OnSeallar 화이트라벨 서면 계약이 필요합니다. [라이선스](https://github.com/seallar-labs/design-system/blob/v0.9.0/LICENSE)와 [구성 요소 고지](https://github.com/seallar-labs/design-system/blob/v0.9.0/NOTICES.txt)를 확인하세요.

[![같은 송금을 라이트·다크 테마로 비교한 화면](https://raw.githubusercontent.com/seallar-labs/design-system/v0.9.0/docs/preview-ko.png)](https://github.com/seallar-labs/design-system/releases/download/v0.9.0/seallar-design-system-preview-0.9.0.zip)

[미리보기 ZIP 다운로드](https://github.com/seallar-labs/design-system/releases/download/v0.9.0/seallar-design-system-preview-0.9.0.zip) 후 압축을 풀어 `index.html`에서 [배지 24개](https://github.com/seallar-labs/design-system/blob/v0.9.0/docs/badges.ko.md)를 비교하세요. `preview.html`에서는 같은 송금을 라이트·다크 모드로 나란히 볼 수 있습니다.

## 로컬 브랜드 스튜디오

소스 저장소에서 Node.js 22 이상으로 `npm run build:site`를 실행하고 최신 브라우저로 `dist/index.html`을 여세요. 별도 설치나 서버가 필요 없습니다. `dist/`에 생성된 라이선스와 고지 파일은 함께 보관하세요. 웹사이트 소스와 내장 Pretendard 글꼴은 npm 패키지에서 제외됩니다.

추천 팔레트를 고르거나 브랜드 색상을 입력하세요. 라이트와 다크에서 각각 색상을 조정하고 본문, 버튼 글자, 상태별 대비를 확인할 수 있습니다. 대비 검사는 이 조합에 한정되므로 실제 화면도 확인하세요. 편집 내용은 브라우저 메모리에만 남습니다. PNG, JPEG, WebP 로고는 기기에서만 사용합니다. 설정 JSON에는 브랜드 이름, 글꼴 이름, 로고 크기와 두 팔레트가 저장됩니다. 불러온 뒤 로고 이미지는 다시 선택하세요. 글꼴 파일은 내보내지 않습니다.

내보낸 CSS는 `data-sds-theme="custom"`과 `data-sds-mode="light"` 또는 `"dark"` 속성이 있는 상위 요소에 적용하세요. 모드별 DTCG 토큰도 받을 수 있습니다. 지급과 A2UI 화면은 가상 데이터를 사용한 조회 전용 예시이며 서명을 요청하거나 거래를 실행하지 않습니다. 내려받은 자료에도 동일한 이용 조건이 적용됩니다.

## 설치와 사용

공개 npm 레지스트리에서 `npm install --save-exact @seallar/design-system@0.9.0`을 실행하세요. GitHub 로그인은 필요하지 않습니다.

[영문 예제](https://github.com/seallar-labs/design-system/blob/v0.9.0/README.md#render-a-sample)에서 HTML 파일명을 `example.ko.html`로 바꾸면 한국어 카드가 표시됩니다. 호스트마다 카드 하나를 연결하고, 교체하기 전에 `unmount()`를 호출하세요. 신뢰된 정적 예제에만 HTML 삽입을 사용하세요. 고객 정보나 모델 응답을 HTML에 넣어서는 안 됩니다.

- `data-sds-theme`은 blue, yellow, pine, graphite, plum을 지원합니다. `data-sds-mode`에 light 또는 dark를 지정하고, 기기 설정을 따를 때는 이 속성을 생략하세요.
- [매니페스트](https://github.com/seallar-labs/design-system/blob/v0.9.0/manifest.json)에서 10개 테마 토큰, 아이콘, 그림, 한국어·영어·일본어·중국어 간체와 번체 예제를 찾을 수 있습니다. 로고 크기는 배치용 값입니다. 고객사 로고와 동적 테마 생성기는 포함하지 않습니다.
- 표시 금액과 네트워크 ID, 주소 원문을 보존하세요. A2UI 예제는 합성 거래를 보여줍니다. 거래 원본 확인과 승인은 신뢰된 OnSeallar에서만 진행합니다. 예제에는 실제 서명, 송금, 외부 호출 기능이 없습니다.

저장소에서 `node --test`로 검증하고 `node scripts/preview.mjs`로 오프라인 `preview.html`을 생성할 수 있습니다.

## 상태 배지

기본 배지는 작은 캡슐형(s)으로, 옅은 배경(soft)에 상태명만 표시합니다. 바로 확인할 한 건만 strong으로 강조합니다. 크기는 xs, s, m, l입니다. 긴 상태명은 줄바꿈하며, 의미를 읽는 데 필요한 문구는 항상 표시합니다. 아이콘은 선택 사항입니다. 블록 포함과 최종 확정을 구분하세요. 배지는 버튼이 아니며 클릭 대상은 별도로 둡니다. 색은 테마마다 정한 상태별 글자와 배경 쌍을 사용하고 강조 시 두 색의 역할을 바꿉니다.

```html
<div class="sds">
  <span class="sds-status" data-tone="pending" data-emphasis="soft" data-shape="pill" data-size="s">승인 대기</span>
</div>
```

기본 팔레트와 새로 생성한 팔레트는 주요 행동과 대기의 색을 분리합니다. 직접 입력하거나 가져온 상태색은 기존 대비 검사만 거치며 자동 추천으로 바꾸지 않습니다.

### 송금 결과 배지

거래 화면에서 이미 확인한 상태를 그대로 `data-outcome`으로 전달합니다. [송금 마크](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/transfer-marks.json)는 상태별 색상 역할과 20 × 20 SVG의 `path`, 선택적 `stroke`만 정의합니다. 아이콘은 장식용이며 상태명은 항상 텍스트로 표시합니다. 서명 거부와 결재 반려는 서로 다른 기호를 사용합니다. 전송 여부 미확인과 검증 불가는 주의로, 최종 확정만 성공으로 표시합니다.

## 업무 헤더, 하단 탭과 숫자 배지

`@seallar/design-system/kit/navigation.mjs`의 `mountWorkspaceHeader`를 사용할 수 있습니다. 테마 다음에 `@seallar/design-system/kit/navigation.css`를 불러오세요. 기관과 테넌트는 한 곳에서 선택하고 알림과 계정은 각각 바로 열 수 있습니다. 앱이 데이터와 권한, 실행 동작을 제공합니다. Esc로 패널을 닫으면 초점이 원래 버튼으로 돌아옵니다.

소스에서 `node scripts/build-site.mjs` 실행 후 `dist/index.html#navigation`에서 확인합니다. 화면 구성 스타일은 `@seallar/design-system/kit/composition.css`에서 불러옵니다. 테마를 먼저 로드하고 [공통 사용 예제](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/navigation.md)를 참고하세요. 앱에서 현재 화면과 메뉴, 실제 개수를 결정합니다. 100~125%에서 핵심 정보를 먼저 읽을 수 있게 하고 확대 시 조작과 정보 접근을 유지합니다. 갤러리의 글자 크기 조절은 헤더와 탭, 배지 검토용입니다.

[버튼·스위치·시트의 리퀴드 모션과 터치 피드백](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/motion.md)

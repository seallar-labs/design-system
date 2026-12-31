# SDS 입력, 페이지 이동, 시트

기존 테마에 `kit/controls.css`와 `kit/composition.css`를 한 번씩 불러온다. 테마를 적용한 루트에 `data-sds-type`을 지정한다. 한 페이지에 다른 테마를 섞는 경우 각 테마 루트에 지정한다. React 19에서는 앱이 이미 사용하는 createElement로 모듈 최상위에서 한 번만 바인딩한다.

```tsx
import { createElement } from "react";
import { createControls } from "@seallar/design-system/kit/controls.mjs";

export const { Input, SearchField, Select, TextArea, SearchIcon,
  SheetBody, SheetFooter, Pagination } = createControls(createElement);
```

- **크기와 행간**. 본문은 `--sds-size-body`와 `--sds-line-body`, 설명은 `--sds-size-note`와 `--sds-line-label`, 섹션은 `--sds-size-section`과 `--sds-line-title`, 금액은 `--sds-size-amount`와 `--sds-line-amount`를 기준으로 한다. 테마의 기존 크기·간격을 참조한다. 단위를 함께 보여 주고 금액 원문과 정밀도는 호스트에서 유지한다.
- **필드**. 인풋의 ref, label, id, aria-describedby, aria-invalid, IME와 폼 제출을 브라우저와 호스트에 그대로 연결한다. 검색 시점과 지우기 후 초점은 호스트가 정한다. SearchIcon은 장식용이다. 터치에서 편집하는 입력은 최소 16px, 컨트롤 높이는 최소 44px로 둔다.
- **페이지**. Pagination은 label과 previous, next 버튼을 받는다. 중앙 children은 현재 페이지 등 실제 확인 가능한 정보에만 사용한다. 전체 건수가 없으면 전체 페이지 수를 추정하지 않는다. 이동 가능 여부와 재조회는 호스트가 처리한다.
- **시트**. 기존 dialog에 data-sds-sheet를 지정한다. 본문과 고정 하단이 분리되는 경우 SheetBody 및 SheetFooter를 사용한다. 페이지 이동이 하단의 유일한 요소라면 Pagination에 footer를 지정한다. 하단 패딩을 조정할 때는 --sds-sheet-bottom을 한 번만 소비한다. 짧은 뷰포트에서는 전체 스크롤을 허용한다. dialog의 이름, 초기 초점, 복귀, Escape, 비활성화와 승인 처리 잠금은 호스트가 유지한다.

일반 HTML에서는 같은 스타일을 data-sds-field, data-sds-pager, data-sds-part 속성으로 사용한다. 선택적 바인딩은 React를 번들하거나 설치하지 않는다. 라이선스는 패키지의 LICENSE와 NOTICES.txt를 따른다.

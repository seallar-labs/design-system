# SDS 입력, 페이지 이동, 시트

기존 테마에 `kit/controls.css`와 `kit/composition.css`를 한 번씩 불러온다. 테마를 적용한 루트에 `data-sds-type`을 지정한다. 한 페이지에 다른 테마를 섞는 경우 각 테마 루트에 지정한다. React 19에서는 앱이 이미 사용하는 createElement로 모듈 최상위에서 한 번만 바인딩한다.

```tsx
import { createElement } from "react";
import { createControls } from "@seallar/design-system/kit/controls.mjs";

export const { Input, DateTimeField, SearchField, Select, TextArea, SearchIcon, Field, ChoiceRow, SheetHeader,
  SheetBody, SheetFooter, Pagination } = createControls(createElement);
```

- **크기와 행간**. 본문은 `--sds-size-body`와 `--sds-line-body`, 설명은 `--sds-size-note`와 `--sds-line-label`, 섹션은 `--sds-size-section`과 `--sds-line-title`, 금액은 `--sds-size-amount`와 `--sds-line-amount`를 기준으로 한다. 테마의 기존 크기·간격을 참조한다. 단위를 함께 보여 주고 금액 원문과 정밀도는 호스트에서 유지한다.
- **필드**. 인풋의 ref, label, id, aria-describedby, aria-invalid, IME와 폼 제출을 브라우저와 호스트에 그대로 연결한다. 검색 시점과 지우기 후 초점은 호스트가 정한다. SearchIcon은 장식용이다. 터치에서 편집하는 입력은 최소 16px, 컨트롤 높이는 최소 44px로 둔다.
- **페이지**. Pagination은 label과 previous, next 버튼을 받는다. 중앙 children은 현재 페이지 등 실제 확인 가능한 정보에만 사용한다. 전체 건수가 없으면 전체 페이지 수를 추정하지 않는다. 이동 가능 여부와 재조회는 호스트가 처리한다.
- **시트**. 기존 dialog에 data-sds-sheet를 지정한다. 본문과 고정 하단이 분리되는 경우 SheetBody 및 SheetFooter를 사용한다. 페이지 이동이 하단의 유일한 요소라면 Pagination에 footer를 지정한다. 하단 패딩을 조정할 때는 --sds-sheet-bottom을 한 번만 소비한다. 짧은 뷰포트에서는 전체 스크롤을 허용한다. dialog의 이름, 초기 초점, 복귀, Escape, 비활성화와 승인 처리 잠금은 호스트가 유지한다.

일반 HTML에서는 같은 스타일을 data-sds-field, data-sds-pager, data-sds-part 속성으로 사용한다. 선택적 바인딩은 React를 번들하거나 설치하지 않는다. 라이선스는 패키지의 LICENSE와 NOTICES.txt를 따른다.

## 입력 설명과 오류

`Field`는 호스트가 제공한 고유한 id로 라벨, 도움말, 오류를 연결한다. 설명 ID가 더 있으면 `describedBy`에 공백으로 구분해 전달한다. 입력값, 유효성 판단, 오류를 보여 줄 시점, 제출 및 재동의는 호스트가 관리한다. 이 바인딩을 입력 하나에 전달한다.

```tsx
const id = useId();
<Field id={id} label={copy.amount} help={copy.limit} error={visibleError}>
  {binding => <TextInput {...binding} value={amount} ref={amountRef}
    onChange={changeAmount} inputMode="decimal" />}
</Field>
```

`layout="inline"`은 바깥 그리드에 라벨과 입력을 배치한다. 외부 라벨이 이미 `htmlFor={id}`로 연결된 경우에만 `externalLabel`을 사용한다. 파일 입력도 기존 네이티브 요소에 같은 속성을 전달한다. 오류가 사라지면 연결된 오류 ID와 경고가 함께 사라진다. 터치 후에는 오류선과 설명을 유지하고 키보드 초점과 고대비 표시는 그대로 둔다.

## 단일 선택, 다중 선택, 동의

`ChoiceRow`는 라벨 하나, 네이티브 입력 하나로 구성된다. 입력의 name, value, disabled, checked, onChange와 ref를 그대로 전달한다. 입력 이외의 동작을 라벨 안에 넣지 않는다.

- 단일 선택은 `type="radio"`에 같은 name을 준다. 사유 선택에 `variant="option"`, 정렬 선택에 `variant="sort"`를 쓴다.
- 다중 선택은 `type="checkbox"`로, 필수 동의는 `variant="consent"`와 required로 표시한다. 표시 설정에는 `variant="preference"`를 쓴다. 자동으로 체크하거나 제출하지 않는다.
- 설정 스위치는 `type="switch"`로 체크박스와 role을 연결한다. `kit/motion.css`를 같이 불러온다. children에는 행 설명을 감싼 span을 넣는다.

## 시트 제목과 배치

`SheetHeader`의 `headingId`는 네이티브 dialog의 aria-labelledby와 같다. 제목, 선택적 주제와 상태 아이콘, 닫기 버튼의 번역과 아이콘을 전달한다. `focusHeading`은 제목을 프로그래밍 방식으로 포커스할 수 있게 한다. 초점을 옮기지 않는다. `busy`는 닫기 버튼을 잠근다. 호스트가 Escape나 요청 취소를 별도로 제어한다.

`data-sds-sheet="modal"`은 가운데, `"plain"`과 `"adaptive"`는 폭 600px 이하에서 아래쪽에 배치한다. `plain`은 대화상자 자체가 하단 안전 여백을 사용하고 `adaptive`에서는 본문과 고정 동작 영역을 분리한다. 두 방식을 섞지 않는다.

## DateTimeField

```tsx
<label>
  <DateTimeField type="datetime-local" zone="local" locale={lang}
    caption={t("accessUntil")} icon={clockIcon} endIcon={chevron}
    emptyLabel={t("choose")} name="expires" required
    value={expires} onChange={event => setExpires(event.currentTarget.value)} />
</label>
```

- `date`와 `month`는 달력상의 날짜·월이다. 시간대로 변환하지 않는다. `datetime-local`은 기기 기준 `zone="local"` 또는 고정 한국 시각 `zone="kst"`을 명시한다. 호스트는 연결된 라벨에 시간 기준을 명시한다. `caption`은 선택한 시각의 GMT 오프셋을 함께 보여 준다.
- 실제 입력은 하나다. 문자열 `value`와 `ref`, 이름, 필수 여부, 범위, `step`, 오류 연결을 그대로 넘긴다. 초 단위 업무에는 `step={1}`을 쓴다. 달력 아이콘은 SDS 레지스트리의 `calendar`, 시각은 `clock`을 쓴다. 아이콘 슬롯에는 장식만 넣는다.
- 업무 시간대와 다른 곳에서는 `alternate={{ timeZone, label }}`로 같은 순간의 현지 시각을 덧붙인다. `kit/chronology.css`를 포함하고 기기 시간대는 `deviceTimeZone()`으로 읽는다. 월·날짜만 있는 달력 값에는 보조 시각을 만들지 않는다.
- 표시용 날짜를 제출하지 않는다. 빈 값은 선택 안내만 보이고, 불완전한 값이나 사라진 현지 시각은 대체 시각을 만들지 않는다. 초점·고대비 환경에서는 브라우저 편집기를 쓴다. 범위·일광절약시간 중복·권한·제출 판단은 호스트에 둔다.

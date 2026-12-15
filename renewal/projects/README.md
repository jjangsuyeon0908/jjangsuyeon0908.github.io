# 작업물 보관

공개 가능한 자료만 연도와 프로젝트 이름으로 구분합니다. 예를 들어 2026/sample/ 아래에 cover.webp와 demo/index.html을 둡니다. 이미지는 가로형을 권장합니다.

catalog.js의 projects 배열에 다음 형식으로 추가합니다. 메인 페이지는 루트 index.html이며 자료 경로는 renewal/ 폴더 기준입니다.

```js
{
  title: '프로젝트명', year: 2026, category: 'Website',
  role: '웹 퍼블리싱', skills: ['HTML', 'CSS'],
  summary: '본인이 맡은 작업과 구현 내용을 작성합니다.',
  cover: 'projects/2026/sample/cover.webp',
  demoUrl: 'projects/2026/sample/demo/index.html',
  siteUrl: '',
  demo: false, featured: true, published: true
},
```

- featured가 true인 작업은 배열 순서로 쇼케이스에 표시합니다. 전체 목록은 최신 연도순입니다.
- siteUrl은 https 주소를 사용합니다. 연결할 페이지가 없으면 해당 URL을 생략합니다.
- demo는 디자인 예시 표시용입니다. 실제 작업으로 전환할 때 기존 예시는 삭제하거나 published를 false로 바꿉니다.
- published는 화면 노출만 제어합니다. 공개 저장소에 올린 파일은 숨겨지지 않습니다.

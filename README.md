# 하루 일본어

소스와 문서는 공개됩니다. 잠금 화면은 배포된 앱에만 적용되며 누구나 소스를 별도로 실행할 수 있습니다.

## 로컬 실행
저장소 루트에서 아래 명령을 실행합니다. Node.js 24와 Python이 필요합니다.

```powershell
Set-Location project
node build.mjs
python -m http.server 8080 --bind 127.0.0.1 --directory docs
```

http://127.0.0.1:8080/ 에서 확인합니다. 서버에는 project/docs만 제공하세요.
최초 빌드는 project/password.txt가 없으면 새 비밀번호를 생성합니다. 기존 배포자는 재빌드 전에 비밀번호 관리자에서 원래 파일을 복원하세요.
비밀번호 파일은 Git에서 제외됩니다. 실제 값을 코드, 문서, GitHub Secrets에 넣지 마세요.

## GitHub Pages
저장소 Settings → Pages → Source에서 GitHub Actions를 선택합니다.
배포자는 로컬에서 빌드한 뒤 변경된 소스와 project/docs를 함께 main에 반영합니다.
워크플로는 이미 암호화된 app.bin을 포함한 project/docs만 게시합니다. GitHub에서 비밀번호 없이 배포할 수 있습니다.
문서만 바꾸면 배포하지 않습니다.

안드로이드 Chrome에서 https://karkata.github.io/MemorizeJapanWords/ 를 열고 메뉴에서 홈 화면에 추가 또는 앱 설치를 선택합니다.
일본어 음성이 없으면 기기의 음성 합성 설정에서 일본어 음성 데이터를 설치하세요. 오프라인 발음 지원은 기기에 따라 다릅니다.

## 관리

- 변경할 때마다 node build.mjs 실행 후 docs를 다시 커밋하고 푸시합니다. 앱 창을 모두 닫고 다시 열어 업데이트를 적용합니다.
- 비밀번호를 바꾸려면 password.txt를 강력한 무작위 문자열로 교체하고 다시 빌드합니다. 예전 배포본과 캐시는 기존 비밀번호로 계속 열립니다.
- 주소와 잠금 화면은 공개됩니다. 서버 인증 및 사용자별 차단은 없습니다. 공용 기기에서는 잠그기를 누르세요. 새로고침, 잠금, 학습 모드 전환 시 진도는 초기화됩니다.


## 손글씨 채점
[Kanakana의 92자 획 자료](https://github.com/funclosure/kanakana-strokes)는 [KanjiVG](https://kanjivg.tagaini.net/) (Ulrich Apel) 기반이며 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)으로 제공됩니다. project/docs/kana-strokes.json은 원본 그대로 포함했습니다. 화면에서는 획 번호와 애니메이션을 추가하고 채점 시 좌표를 변환합니다. 변환된 획 자료도 동일한 라이선스를 적용합니다.

온라인으로 한 번 불러온 뒤 오프라인에서도 사용할 수 있습니다. 기본 자형의 폭과 기울기를 변형한 예시를 비교하는 3-최근접 이웃 분류기를 사용합니다. 글자마다 표준 획수 하나를 사용하므로 이어 쓰거나 다른 획순을 쓰면 판정이 달라질 수 있습니다. 손글씨는 서버로 보내지 않습니다.

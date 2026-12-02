#!/bin/zsh
# 가족용 비밀번호를 macOS 키체인에 저장합니다. 입력한 비밀번호는 화면/파일에 남지 않아요.
echo "가족이 페이지를 열 때 쓸 비밀번호를 두 번 입력하세요."
security add-generic-password -U -s school-notice -a family -w
echo "저장 완료. 이제 node encrypt.mjs 로 다시 암호화하면 새 비밀번호가 적용돼요."

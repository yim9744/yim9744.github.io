document.getElementById('collaboration-form').addEventListener('submit', function (event) {
  event.preventDefault();
  const email = document.getElementById('visitor-email').value.trim();
  const subject = '포트폴리오 협업 문의';
  const body = '안녕하세요, 협업을 문의드립니다.\n\n답변 받을 이메일: ' + email + '\n\n문의 내용:\n';
  window.location.href = 'mailto:tang3332@naver.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});

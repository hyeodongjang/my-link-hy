/**
 * 한국어 조사 '(으)로'를 앞 단어의 끝소리에 맞게 반환합니다.
 *
 * - 한글 음절: 받침이 없거나(모음) 'ㄹ' 받침이면 '로', 그 외 받침이면 '으로'
 * - 숫자: 0, 3, 6은 '으로', 그 외(1, 2, 4, 5, 7, 8, 9)는 '로'
 * - 영문: 모음(a, e, i, o, u, y) 및 'l', 'r' 등으로 끝나면 '로', 자음 받침(m, n 등)은 '으로'
 */
export function getEuroParticle(text: string): "으로" | "로" {
  const trimmed = text.trim();
  if (!trimmed) {
    return "으로";
  }

  // 끝에서부터 한글 음절, 영문, 숫자를 찾는다 (공백·특수문자·괄호 등 무시)
  let targetChar = "";
  for (let i = trimmed.length - 1; i >= 0; i -= 1) {
    const ch = trimmed[i];
    if (/[\uAC00-\uD7A3a-zA-Z0-9]/.test(ch)) {
      targetChar = ch;
      break;
    }
  }

  if (!targetChar) {
    return "으로";
  }

  const code = targetChar.charCodeAt(0);

  // 완성형 한글 음절 (가 ~ 힣)
  if (code >= 0xac00 && code <= 0xd7a3) {
    const jongseong = (code - 0xac00) % 28;
    // 0: 받침 없음(모음), 8: ㄹ 받침 -> '로'
    return jongseong === 0 || jongseong === 8 ? "로" : "으로";
  }

  // 숫자 (0: 영, 3: 삼, 6: 육 -> '으로' / 1: 일, 2: 이, 4: 사, 5: 오, 7: 칠, 8: 팔, 9: 구 -> '로')
  if (code >= 0x30 && code <= 0x39) {
    return targetChar === "0" || targetChar === "3" || targetChar === "6"
      ? "으로"
      : "로";
  }

  // 영문자: 모음 및 l, r, s, x, z, f, v, w, h 계열은 '로'
  const lower = targetChar.toLowerCase();
  if ("aeiouylrsxzfvhw".includes(lower)) {
    return "로";
  }

  return "으로";
}

/**
 * 단어 뒤에 자연스러운 '(으)로' 조사를 붙여 반환합니다.
 */
export function appendEuroParticle(text: string): string {
  return `${text}${getEuroParticle(text)}`;
}

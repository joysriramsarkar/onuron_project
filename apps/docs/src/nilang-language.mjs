/** Minimal TextMate grammar for NilLang documentation examples. */
export default {
  name: "nil",
  scopeName: "source.nil",
  aliases: ["nilang"],
  patterns: [
    { match: "#.*$", name: "comment.line.number-sign.nil" },
    { match: "\\\"(?:\\\\.|[^\\\"\\\\])*\\\"", name: "string.quoted.double.nil" },
    { match: "\\b(?:let|mut|fn|if|else|for|while|return|true|false|null|nil)\\b", name: "keyword.control.nil" },
    { match: "\\b\\d+(?:\\.\\d+)?\\b", name: "constant.numeric.nil" },
    { match: "(?:==|!=|<=|>=|=>|&&|\\|\\||[+*/%=<>!-])", name: "keyword.operator.nil" },
  ],
};

export const REFERRAL_OPTIONS = [
  {
    value: "Through a Friend",
    detailLabel: "Friend’s Name",
    placeholder: "e.g. Rahul Deshmukh",
    required: true,
  },
  {
    value: "Through a Spouse",
    detailLabel: "Spouse’s Name",
    placeholder: "e.g. Priya Deshmukh",
    required: true,
  },
  {
    value: "Through a Relative",
    detailLabel: "Relative’s Name",
    placeholder: "e.g. Amit Patil",
    required: true,
  },
  {
    value: "Friend’s WhatsApp Status",
    detailLabel: "Friend’s Name or WhatsApp Number",
    placeholder: "e.g. Rahul Deshmukh or +91 98230 12345",
    required: true,
  },
  {
    value: "Friend’s Facebook Post",
    detailLabel: "Friend’s Facebook ID",
    placeholder: "e.g. rahul.deshmukh or Profile Link",
    required: true,
  },
  {
    value: "Friend’s Instagram Post",
    detailLabel: "Friend’s INSTA ID",
    placeholder: "e.g. @rahul_deshmukh",
    required: true,
  },
  {
    value: "Friend’s YouTube Video",
    detailLabel: "Friend’s YouTube ID",
    placeholder: "e.g. @channelname or Channel Link",
    required: true,
  },
  {
    value: "Direct Meet (Sales Person)",
    detailLabel: "Sales Person Name",
    placeholder: "e.g. Amit Sharma (Sales Executive)",
    required: true,
  },
  {
    value: "Google Search",
    detailLabel: "",
    placeholder: "",
    required: false,
  },
];

export const REFERRAL_SOURCE_VALUES = REFERRAL_OPTIONS.map((option) => option.value);

export const REFERRAL_INPUT_MAP = REFERRAL_OPTIONS.reduce((acc, option) => {
  acc[option.value] = {
    label: option.detailLabel,
    placeholder: option.placeholder,
    required: option.required,
  };
  return acc;
}, {});

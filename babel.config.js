module.exports = function (api) {
  api.cache(true);
  return {
    // nativewind/babel also adds the Reanimated (Worklets) plugin
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }], "nativewind/babel"],
  };
};

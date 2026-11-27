const { RuleTester } = require('eslint');

const rule = require('./jsx-props-order');

const ruleTester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

ruleTester.run('worlder/jsx-props-order', rule, {
  valid: [
    '<List data={orders} isRefreshing ListEmptyComponent={Empty} keyExtractor={getKey} renderItem={renderRow} onRefresh={refetch} />',
    '<ChatExpert title={title} ref={containerRef} setIsAttachmentOpen={setOpen} handleUnarchiveChat={unarchive} onSend={send} />',
    // spread is a boundary: each side is checked on its own
    '<Button onPress={save} {...rest} label="Save" />',
    '<Input settings={settings} onboarding={step} />', // "set"/"on" + lowercase are value names
  ],
  invalid: [
    {
      code: '<FlashList data={orders} keyExtractor={getKey} ListEmptyComponent={Empty} refreshing={isRefetching} />',
      output: '<FlashList data={orders} refreshing={isRefetching} ListEmptyComponent={Empty} keyExtractor={getKey} />',
      errors: [{ messageId: 'order', data: { name: 'ListEmptyComponent', group: 'component', after: 'function' } }],
    },
    {
      code: '<Pressable style={({ pressed }) => [styles.row]} accessibilityRole="button" onPress={open} />',
      output: '<Pressable accessibilityRole="button" style={({ pressed }) => [styles.row]} onPress={open} />',
      errors: [{ messageId: 'order' }],
    },
    {
      // a comment inside the props: reported, but not auto-fixed
      code: '<Row onPress={open} /* keep */ title={title} />',
      output: null,
      errors: [{ messageId: 'order', data: { name: 'title', group: 'value', after: 'function' } }],
    },
  ],
});

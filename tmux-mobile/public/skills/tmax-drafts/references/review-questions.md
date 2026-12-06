# Inline review questions

Place each question next to the passage it concerns. Use a disabled fieldset with a unique `data-tmax-question` value and a visible `legend`. Start the ID with a letter. Use up to 64 letters, digits, underscores or hyphens. Keep the ID when revising the same question.

Use the language of the Draft for the legend, labels and option values. Each choice value is what the comment will say. Give radio inputs in the same question a shared name, and use a different name for each question. Give each question a clear legend so its comment can be located in the Draft later.

## Choose one

```html
<fieldset data-tmax-question="rollout" disabled>
  <legend>Which rollout should we use?</legend>
  <label><input type="radio" name="rollout" value="Start with one team"> Start with one team</label>
  <label><input type="radio" name="rollout" value="Roll out to all teams"> Roll out to all teams</label>
</fieldset>
```

For a dropdown, use a labeled `select` and set the initial placeholder option to `value=""`.

## Choose several

```html
<fieldset data-tmax-question="validation" disabled>
  <legend>Which checks should block rollout?</legend>
  <label><input type="checkbox" value="Sign-in"> Sign-in</label>
  <label><input type="checkbox" value="Sync"> Sync</label>
  <label><input type="checkbox" value="Accessibility"> Accessibility</label>
</fieldset>
```

## Ask for a written answer

```html
<fieldset data-tmax-question="risks" disabled>
  <legend>What risks should we address first?</legend>
  <label for="risks-answer">Your answer</label>
  <textarea id="risks-answer" rows="4" maxlength="4000"></textarea>
</fieldset>
```

The private T-MAX reader enables the controls. After the reader chooses or types an answer, they use **Add as comment** in the reader. The Host saves one comment per submission, attaches it to the legend at the version being read, and lists it with the other comments for **Ask Agent to revise**.

Keep the `disabled` attribute in the source HTML so public links and downloaded copies show the questions in read-only form. The Host supplies the submit action. Use ordinary labels and controls inside each fieldset, without a separate form, submission script or API call. Leave choices empty by default, keep the controls keyboard-accessible and give each label enough room to tap on a phone.

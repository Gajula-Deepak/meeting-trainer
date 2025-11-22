# Training Modules from Recurring Meetings

## Project: Digital Services Modernization

### Role: Forms Developer

**Key Themes:** form, data, model, schema, field, forms, open, fields, not, each, node, bindings, preview, verify, name, project, digital, services, modernization, role

#### How-To Guides

**1. How To: Update a Data Model Mapping**  _(from meeting-1.txt)_

   1. Open the form in the authoring interface
   2. Go to Data Source > Select the relevant schema
   3. Expand the hierarchy and map each node to the form fields
   4. Validate the bindings in Preview mode
   5. Save the configuration

#### FAQs

**Q1. What should we check when a field does not bind properly?**

Verify that the field name matches the node name in the schema and confirm that the schema is included in the data model.

**Q2. What is the recommended way to verify a form's bindings?**

Use the form preview and inspect each field for correct data-path references.

---

### Role: Backend Engineer

**Key Themes:** service, template, templates, backend, rendering, generation, larger, slow, response, document, latency, times, more, project, digital, services, modernization, role, engineer, date

#### How-To Guides

**1. Steps: Troubleshoot Template Generation Latency**  _(from meeting-2.txt)_

   1. Reproduce the slow template scenario using a large sample payload
   2. Check the backend logs for repeated retry attempts
   3. Validate the connection configuration to the document rendering endpoint
   4. Enable trace logging temporarily to inspect response times
   5. Compare execution times with smaller payloads

#### FAQs

**Q1. Why do larger templates take longer to generate?**

They include more validation checks and more elements in the data structure, increasing processing time.

**Q2. How can we reduce latency?**

Consider caching static parts of templates and optimizing unnecessary lookups.

---

## Project: Self-Service Portal Enhancements

### Role: Full-Stack Developer

**Key Themes:** form, across, changes, variants, release, data, correct, issues, reusable, related, forms, project, self, service, portal, enhancements, role, full, stack, developer

#### How-To Guides

**1. How To: Prepare a Form for Release Testing**  _(from meeting-3.txt)_

   1. Verify that the data source configuration is correct
   2. Run form-level validation and resolve warnings
   3. Attach the correct output template and check layout
   4. Test with multiple sample submissions
   5. Document any issues found for QA

#### FAQs

**Q1. What should be included in the release notes?**

List functional changes, updated components, resolved bugs, and known issues.

**Q2. How do we ensure consistency across form variants?**

Use reusable fragments and maintain synchronized data models across related forms.

---


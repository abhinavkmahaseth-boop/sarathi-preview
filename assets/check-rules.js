// Common Indian business scenarios. Review thresholds against the linked sources before updating.
(function () {
  const tenLakh = new Set(['Manipur', 'Mizoram', 'Nagaland', 'Tripura']);
  const twentyLakhGoods = new Set(['Arunachal Pradesh', 'Meghalaya', 'Puducherry', 'Sikkim', 'Telangana', 'Uttarakhand']);
  const rupees = value => '₹' + value.toLocaleString('en-IN', { maximumFractionDigits: 2 });

  function registration({ state, supply, turnover, exception }) {
    if (exception !== 'none' || supply === 'unsure') {
      const reasons = {
        interstate: 'Identify each supply location, destination, export and type of supply. Check interstate registration rules and available exemptions.',
        online: 'Confirm the platform’s role, enrolment conditions, supply type and whether sales cross state borders.',
        goods: 'Check the product classification against exclusions from the enhanced goods threshold.',
        other: 'Review compulsory registration, reverse charge and any applicable exemption before relying on turnover.'
      };
      return {
        title: 'Registration needs a separate review',
        actions: [reasons[exception] || 'Classify supplies as taxable, exempt or mixed.',
          'Prepare a PAN-wide turnover summary and a list of states you supply from. Check sections 22–24 and current notifications.']
      };
    }
    if (supply === 'exempt') {
      return { title: 'Generally outside registration under section 23', actions: [
        'Confirm that every supply is wholly exempt or non-taxable. Zero-rated exports need separate review.',
        'Recheck if you start taxable supplies or become liable under a special provision.'
      ] };
    }
    let limit = 2000000;
    if (tenLakh.has(state)) limit = 1000000;
    else if (supply === 'goods' && !twentyLakhGoods.has(state)) limit = 4000000;
    const amount = Number(turnover);
    const crossed = amount > limit;
    const actions = [
      'The usual threshold in ' + state + ' for ' + (supply === 'goods' ? 'eligible goods only' : 'services or mixed supplies') + ' is ' + rupees(limit) + '.',
      'Your all-India turnover is ' + rupees(amount) + '.'
    ];
    if (crossed) {
      actions.push('The threshold was exceeded by ' + rupees(amount - limit) + '. Identify when it was crossed and review registration immediately.');
    } else {
      actions.push(amount === limit ? 'You are exactly at the threshold. Review the next supply before invoicing.' :
        'You have ' + rupees(limit - amount) + ' to the threshold. Track aggregate turnover throughout the financial year.');
    }
    actions.push('Confirm compulsory registration and exemptions separately. Existing registrations continue until formally cancelled.');
    return { title: crossed ? 'Registration likely required' : 'Turnover threshold has not been exceeded', actions };
  }

  function compliance(data) {
    const urgent = [];
    const tasks = [];
    if (data.notice !== 'no') urgent.push('Check portal notices and missed filings first. Record each response date and assign a person to handle it.');
    if (data.gst === 'behind') urgent.push('List overdue GST periods, reconcile invoices and check tax, interest and late fees before filing.');
    if (data.books !== 'yes') tasks.push('Match bank statements to entries and gather missing sales, purchase and expense records.');
    if (data.gst === 'unregistered' || data.gst === 'unsure') tasks.push('Check your GST registration status, turnover threshold and any compulsory registration rules.');
    if (data.gst === 'current') tasks.push('Match purchase records to GSTR-2B and review the next applicable GST due date.');
    if (data.tax !== 'yes') tasks.push('Estimate annual tax after credits and check advance tax, TDS and return obligations.');
    if (data.entity === 'company' || data.entity === 'llp') tasks.push('Check the ' + (data.entity === 'llp' ? 'LLP' : 'company') + ' annual filing record on MCA and gather signed accounts.');
    if (data.entity === 'firm') tasks.push('Review the partnership deed, partner accounts and payment records for the year.');
    if (data.entity === 'other') tasks.push('Confirm the entity classification before choosing filing forms.');
    if (data.staff !== 'no') tasks.push('Review payroll, salary withholding, state obligations and PF and ESIC coverage.');
    tasks.push('Keep acknowledgements with the reconciliations and schedule your next review.');
    return { title: urgent.length ? 'Review overdue items first' : 'Your next compliance checks', actions: urgent.concat(tasks) };
  }

  function structure({ owners, equity, limited, special }) {
    if (special !== 'no') return { title: 'Check eligibility before choosing a structure', actions: [
      'Confirm the business purpose, regulated activities, ownership and residency restrictions.',
      'Review sector approvals, cross-border investment rules or non-profit requirements as applicable.'
    ] };
    if (equity === 'yes') return { title: 'Explore a private limited company', actions: [
      owners === 'solo' ? 'An ordinary private company needs at least two members. Plan when a second member will join. An OPC has only one member.' : 'Agree share ownership, voting rights and founder responsibilities before incorporation.',
      'Compare investor requirements with company audit, annual filing and governance obligations.'
    ] };
    const solo = owners === 'solo';
    const simple = solo ? 'Sole proprietorship' : 'Partnership firm';
    const protectedForm = solo ? 'One Person Company (OPC)' : 'Limited liability partnership (LLP)';
    const personal = simple + ' — ' + (solo ? 'One owner manages the business and bears personal liability.' : 'Partners agree on profit sharing and can be personally liable for firm debts.');
    const separate = protectedForm + ' — ' + (solo ? 'Check member and nominee eligibility, company audit and annual filings.' : 'Agree partner contributions and responsibilities, and plan for MCA filings.');
    const actions = limited === 'no' ? [personal, separate] : [separate, personal];
    actions.push('Check personal guarantees and statutory duties. Limited liability has exceptions.');
    if (equity === 'unsure') actions.push('Compare a private limited company before seeking outside share capital.');
    const uncertain = limited === 'unsure' || equity === 'unsure';
    return { title: uncertain ? 'Compare these options' : 'Explore ' + (limited === 'yes' ? protectedForm : simple), actions };
  }

  window.businessChecks = { compliance, structure, 'gst-registration': registration };
})();

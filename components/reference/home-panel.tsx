const supportItems = [
  'To watch our online help videos',
  'To view our user guides',
  'To view our FAQs',
  'To view data privacy notice',
]

export function HomePanel() {
  return (
    <main className="home-page">
      <h1>Hi MOHD ADNAN Bin Ahmad,<br />Welcome to businessONLINE</h1>
      <div className="welcome-description">
        <p className="platform-description">businessONLINE is a group wide, single instance, multi-entity digital banking platform that supports the financial needs of our customers<br className="reference-line-break" /> across geographies.</p>
        <p>It delivers a full suite of cash management trade finance and liquidity management solutions to the bank&apos;s customer, ranging from small and medium sized businesses to large corporations and government institutions.</p>
        <p>To use businessONLINE, simply click on the tabs shown below.</p>
      </div>
      <section className="support-section" aria-labelledby="support-heading">
        <h2 id="support-heading">Looking for support?</h2>
        <div className="support-options">
          {supportItems.map((item) => (
            <div className="support-option" key={item}>
              <p>{item}</p>
              <button type="button" className="reference-text-link" disabled>Click here</button>
            </div>
          ))}
        </div>
        <p className="contact-introduction">For more Information on businessONLINE products, feedback and suggestions please contact your<br className="reference-line-break" /> relationship manager or our service desk as below:</p>
        <div className="contact-columns">
          <section aria-labelledby="business-contact-heading">
            <h3 id="business-contact-heading">For Business banking clients:</h3>
            <p>Tel: 600 540009</p>
            <p>Email: <span className="reference-text-link">businessONLINEhelp@emiratesnbd.com</span></p>
            <p>Timings: 08:00 AM to 05:00 PM (UAE Local Time, GMT +4)</p>
            <p>Monday to Saturday</p>
          </section>
          <section aria-labelledby="corporate-contact-heading">
            <h3 id="corporate-contact-heading">For Corporate &amp; Institutional banking clients:</h3>
            <p>Tel: +971 4 3160214 - Select Option 2 and then Option 2 on IVR</p>
            <p>Email: <span className="reference-text-link">businessONLINEWB@emiratesnbd.com</span></p>
            <p>Timings: 08:00 AM to 05:00 PM (UAE Local Time, GMT +4)</p>
            <p>Monday to Saturday</p>
          </section>
        </div>
      </section>
    </main>
  )
}

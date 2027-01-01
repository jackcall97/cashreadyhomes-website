import SiteLayout from "@/components/SiteLayout";
import SEOHead from "@/components/SEOHead";

export default function SmsTerms() {
  return (
    <SiteLayout>
      <SEOHead
        title="SMS Terms & Conditions | Cash Ready Homes Hudson Valley"
        description="SMS Terms & Conditions for Cash Ready Homes Hudson Valley Seller Follow-Up. Learn about text message consent, frequency, rates, and how to opt out."
        canonical="/sms-terms"
      />

      <section style={{ backgroundColor: "#1a3d1a" }} className="py-16">
        <div className="container text-center">
          <h1 className="text-white font-black text-4xl lg:text-5xl mb-4">SMS Terms &amp; Conditions</h1>
          <p className="text-gray-300 text-lg">Last updated: January 2027</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container max-w-3xl mx-auto prose prose-gray prose-headings:text-[#1a3d1a] prose-headings:font-black prose-a:text-[#1a3d1a]">
          <h2>1. Program Description</h2>
          <p>
            Cash Ready Homes Hudson Valley Seller Follow-Up is a text messaging program.
          </p>
          <p>
            We send texts about your property inquiry, such as offer updates, appointment scheduling, and follow-ups, as well as occasional marketing texts about selling your property. We send these texts only to people who gave us their number and consented to receive them, for example through a website form or by asking us to text them. You may also give consent verbally during a phone call with us, and we keep a record of that consent.
          </p>

          <h2>2. Consent</h2>
          <p>
            Consent to receive text messages is not a condition of any purchase or sale.
          </p>

          <h2>3. Message Frequency and Rates</h2>
          <p>
            Message frequency varies. Message and data rates may apply.
          </p>

          <h2>4. Opting Out</h2>
          <p>
            Reply STOP to opt out at any time. You will receive one final message confirming you have been unsubscribed. Opt-out keywords such as STOP, END, CANCEL, UNSUBSCRIBE, and QUIT all work.
          </p>

          <h2>5. Help and Support</h2>
          <p>
            Reply HELP for help. You can also contact us for support:
          </p>
          <ul>
            <li><strong>Phone:</strong> <a href="tel:+19293565144">(929) 356-5144</a></li>
            <li><strong>Email:</strong> <a href="mailto:jack@cashreadyhomeshudsonvalley.com">jack@cashreadyhomeshudsonvalley.com</a></li>
          </ul>

          <h2>6. Carrier Liability</h2>
          <p>
            Carriers are not liable for delayed or undelivered messages.
          </p>

          <h2>7. Privacy</h2>
          <p>
            No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. Text messaging originator opt-in data and consent will not be shared with or sold to any third parties.
          </p>
          <p>
            For more information, please read our <a href="/privacy-policy">Privacy Policy</a>.
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}

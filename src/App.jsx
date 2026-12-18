import { useState, useEffect } from "react";
import {
  BrowserRouter, Routes, Route, Link,
  useParams, useNavigate
} from "react-router-dom";
import {
  collection, getDocs, getDoc, addDoc,
  updateDoc, deleteDoc, doc, query, orderBy
} from "firebase/firestore";
import db from "./db";
import "./App.css";

function ContactList() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadContacts() {
      const q = query(
        collection(db, "contacts"),
        orderBy("lastName")
      );
      const snapshot = await getDocs(q);
      setContacts(snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      })));
    }
    loadContacts();
  }, []);

  const filtered = contacts.filter(contact =>
    `${contact.firstName} ${contact.lastName}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section>
      <div className="heading">
        <h2>All Contacts</h2>
        <Link className="button" to="/new">
          + Add Contact
        </Link>
      </div>

      <input
        className="search"
        placeholder="Search contacts..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <p className="muted">{filtered.length} contacts</p>

      {filtered.map(contact => (
        <Link
          className="contact"
          key={contact.id}
          to={`/contacts/${contact.id}`}
        >
          <span className="avatar">
            {contact.firstName[0]}{contact.lastName[0]}
          </span>
          <div>
            <strong>
              {contact.firstName} {contact.lastName}
            </strong>
            <p>{contact.email}</p>
          </div>
          <span className="arrow">›</span>
        </Link>
      ))}

      {filtered.length === 0 && <p>No contacts found.</p>}
    </section>
  );
}

function ContactDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contact, setContact] = useState(null);

  useEffect(() => {
    async function loadContact() {
      const snapshot = await getDoc(doc(db, "contacts", id));
      if (snapshot.exists()) {
        setContact(snapshot.data());
      }
    }
    loadContact();
  }, [id]);

  async function removeContact() {
    if (window.confirm("Delete this contact?")) {
      await deleteDoc(doc(db, "contacts", id));
      navigate("/");
    }
  }

  if (!contact) return <p>Loading contact...</p>;

  return (
    <section>
      <Link to="/">← All Contacts</Link>
      <div className="profile">
        <span className="avatar large">
          {contact.firstName[0]}{contact.lastName[0]}
        </span>
        <h2>{contact.firstName} {contact.lastName}</h2>
        <p>Contact Information</p>
      </div>

      <div className="info">
        <p><strong>First Name:</strong> {contact.firstName}</p>
        <p><strong>Last Name:</strong> {contact.lastName}</p>
        <p><strong>Email:</strong> {contact.email}</p>
      </div>

      <div className="actions">
        <Link className="button" to={`/edit/${id}`}>
          Edit Contact
        </Link>
        <button className="danger" onClick={removeContact}>
          Delete Contact
        </button>
      </div>
    </section>
  );
}

function ContactForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    async function loadContact() {
      if (id) {
        const snapshot = await getDoc(doc(db, "contacts", id));
        if (snapshot.exists()) {
          const data = snapshot.data();
          setFirstName(data.firstName);
          setLastName(data.lastName);
          setEmail(data.email);
        }
      }
    }
    loadContact();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();

    const contact = { firstName, lastName, email };

    if (id) {
      await updateDoc(doc(db, "contacts", id), contact);
      navigate(`/contacts/${id}`);
    } else {
      const newContact = await addDoc(
        collection(db, "contacts"), contact
      );
      navigate(`/contacts/${newContact.id}`);
    }
  }

  return (
    <section>
      <Link to="/">← All Contacts</Link>
      <h2>{id ? "Edit Contact" : "New Contact"}</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="firstName">First Name</label>
        <input
          id="firstName"
          value={firstName}
          onChange={e => setFirstName(e.target.value)}
          required
        />

        <label htmlFor="lastName">Last Name</label>
        <input
          id="lastName"
          value={lastName}
          onChange={e => setLastName(e.target.value)}
          required
        />

        <label htmlFor="email">Email Address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <div className="actions">
          <button type="submit">Save Contact</button>
          <Link to={id ? `/contacts/${id}` : "/"}>
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <header>
        <Link to="/">Contact Book</Link>
        <p>Keep your connections organized.</p>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<ContactList />} />
          <Route path="/new" element={<ContactForm />} />
          <Route path="/contacts/:id" element={<ContactDetails />} />
          <Route path="/edit/:id" element={<ContactForm />} />
        </Routes>
      </main>

      <footer>Contact Book | React & Firebase</footer>
    </BrowserRouter>
  );
}
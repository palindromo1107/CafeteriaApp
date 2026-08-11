import { useEffect, useState } from "react";
import { Button, Container, Form, Modal, Nav, Navbar, Table } from "react-bootstrap";
import { Link } from "react-router";
import * as yup from "yup";

const Clientes = () => {

    const URL_BASE = "http://localhost:3001";
    const [formData, setFormData] = useState({
        nome: "",
        email: "",
        nascimento: "",
        cep: ""
    })

    const [mostrarModal, setMostrarModal] = useState(false)
    const [clienteEditando, setClienteEditando] = useState(null)
    const [clientes, setClientes] = useState([])
    const [errors, setErrors] = useState({})

    const clienteValidacao = yup.object({
        nome: yup
            .string()
            .required("O nome é obrigatório"),
        email: yup
            .string()
            .email("Digite um e-mail válido")
            .required("O e-mail é obrigatório"),
        nascimento: yup
            .date()
            .typeError("Digite uma data válida")
            .required("A data de nascimento é obrigatória"),
        cep: yup
            .string()
            .required("O CEP é obrigatório")
    })

    useEffect(() => {
        fetch(`${URL_BASE}/clientes`)
            .then((response) => {
                return response.json();
            })
            .then((data) => {
                console.log(data);
                setClientes([...data]);
            })
            .catch((error) => { });
    }, [])

    const abrirCadastro = () => {
        setClienteEditando(null);

        setFormData({
            nome: "",
            email: "",
            nascimento: "",
            cep: ""
        });

        setErrors({})
        setMostrarModal(true)
    }

    const handleEditar = (cliente) => {
        setClienteEditando(cliente);

        setFormData({
            nome: cliente.nome,
            email: cliente.email,
            nascimento: cliente.nascimento,
            cep: cliente.cep
        });

        setErrors({})
        setMostrarModal(true);
    }

    const fecharModal = () => {
        setMostrarModal(false)
    }

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData({
            ...formData,
            [name]: value
        });
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            await clienteValidacao.validate(formData, {
                abortEarly: false
            });
            let requisicaoHTTP;

            if (clienteEditando) {
                requisicaoHTTP = {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    }, body: JSON.stringify(formData),
                }
                const response = await fetch(`${URL_BASE}/clientes/${clienteEditando.id}`, requisicaoHTTP)
                if (!response.ok) {
                    throw new Error('Erro ao editar cliente')
                }
            } else {
                requisicaoHTTP = {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    }, body:
                        JSON.stringify(formData),
                }
                const response = await fetch(`${URL_BASE}/clientes`, requisicaoHTTP)
                if (!response.ok) {
                    throw new Error('Erro ao cadastrar cliente')
                }
            }

            const responseClientes = await fetch(`${URL_BASE}/clientes`)
            const clientesAtualizados = await responseClientes.json()
            setClientes(clientesAtualizados);

            setMostrarModal(false)
            setFormData({
                nome: '',
                email: '',
                nascimento: '',
                cep: ''
            })
        } catch (validationError) {
            if (validationError.name === "ValidationError") {
                const fieldErrors = {};
                validationError.inner.forEach((err) => {
                    fieldErrors[err.path] = err.message;
                });
                setErrors(fieldErrors);
            } else {
                console.error(
                    "Erro ao salvar cliente:",
                    validationError
                );
            }
        }
    };

    const handleDelete = (id) => {
        try {
            fetch(`${URL_BASE}/clientes/${id}`, {
                method: "DELETE"
            });

            const responseClientes = fetch(
                `${URL_BASE}/clientes`
            );

            const clientesAtualizados = responseClientes.json();

            setClientes(clientesAtualizados)

        } catch (erro) {
            console.error("Erro ao remover cliente:", erro);
        }
    }

    return (
        <Container>

            <Navbar expand="lg" className="bg-body-tertiary">
                <Container>
                    <Navbar.Brand href="#home">CafeteriaWeb</Navbar.Brand>
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    <Navbar.Collapse id="basic-navbar-nav">
                        <Nav className="me-auto">
                            <Nav.Link as={Link} to="/">Clientes</Nav.Link>
                            <Nav.Link as={Link} to="/produtos">Produtos</Nav.Link>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
            <br /><br />

            <Button
                variant="primary"
                onClick={abrirCadastro}
            >
                + Novo Cliente
            </Button>
            <br /><br />

            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>E-mail</th>
                        <th>Nascimento</th>
                        <th>CEP</th>
                        <th>Ações</th>
                    </tr>
                </thead>

                <tbody>
                    {clientes.map((cliente) => (
                        <tr key={cliente.id}>
                            <td>
                                {cliente.nome}
                            </td>
                            <td>
                                {cliente.email}
                            </td>
                            <td>
                                {cliente.nascimento}
                            </td>
                            <td>
                                {cliente.cep}
                            </td>
                            <td>
                                <Button
                                    variant="warning"
                                    size="sm"
                                    className="me-2"
                                    onClick={() =>
                                        handleEditar(cliente)
                                    }
                                >
                                    Editar
                                </Button>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => handleDelete(cliente.id)}>
                                    Remover
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Modal
                show={mostrarModal}
                onHide={fecharModal}
                centered
            >

                <Modal.Header closeButton>
                    <Modal.Title>
                        {clienteEditando
                            ? "Editar Cliente"
                            : "Novo Cliente"}
                    </Modal.Title>
                </Modal.Header>

                <Form onSubmit={handleSubmit}>

                    <Modal.Body>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                Nome
                            </Form.Label>
                            <Form.Control
                                type="text"
                                name="nome"
                                value={formData.nome}
                                onChange={handleChange}
                                isInvalid={!!errors.nome}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.nome}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                E-mail
                            </Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                isInvalid={!!errors.email}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.email}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                Data de nascimento
                            </Form.Label>
                            <Form.Control
                                type="date"
                                name="nascimento"
                                value={formData.nascimento}
                                onChange={handleChange}
                                isInvalid={errors.nascimento}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.nascimento}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                CEP
                            </Form.Label>
                            <Form.Control
                                type="text"
                                name="cep"
                                placeholder="00000-000"
                                value={formData.cep}
                                onChange={handleChange}
                                isInvalid={errors.cep}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.cep}
                            </Form.Control.Feedback>
                        </Form.Group>
                    </Modal.Body>

                    <Modal.Footer>
                        <Button
                            variant="secondary"
                            onClick={fecharModal}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="success"
                            type="submit"
                        >
                            Salvar
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

        </Container>
    )
}

export default Clientes
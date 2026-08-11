import { useEffect, useState } from "react"
import { Container, Nav, Navbar, Table, Button, Modal, Form } from "react-bootstrap"
import { Link } from "react-router"
import * as yup from "yup";

const Produtos = () => {

    const URL_BASE = "http://localhost:3001"
    const [produtos, setProdutos] = useState([])
    const [mostrarModal, setMostrarModal] = useState(false)
    const [formData, setFormData] = useState({
        nome: "",
        preco: ""
    })

    const [errors, setErrors] = useState({})

    const produtoValidacao = yup.object({

        nome: yup
            .string()
            .required("O nome é obrigatório"),

        preco: yup
            .number()
            .typeError("O preço deve ser um número")
            .positive("O preço deve ser maior que zero")
            .required("O preço é obrigatório")

    })

    const abrirCadastro = () => {
        setFormData({
            nome: "",
            preco: ""
        });
        setErrors({});
        setMostrarModal(true);
    }

    const fecharModal = () => {
        setMostrarModal(false);
        setErrors({});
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
            await produtoValidacao.validate(
                formData,
                {
                    abortEarly: false
                }
            )

            setErrors({});

            const requisicaoHTTP = {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nome: formData.nome,
                    preco: Number(formData.preco)
                })
            }

            const response = await fetch(
                `${URL_BASE}/produtos`,
                requisicaoHTTP
            );
            if (!response.ok) {
                throw new Error(
                    "Erro ao cadastrar produto"
                );
            }

            const responseProdutos = await fetch(`${URL_BASE}/produtos`)
            const produtosAtualizados = await responseProdutos.json()
            setProdutos(produtosAtualizados)

            setFormData({
                nome: "",
                preco: ""
            });
            setMostrarModal(false);

        } catch (validationError) {

            if (validationError.name === "ValidationError") {
                const fieldErrors = {};
                validationError.inner.forEach(
                    (err) => {
                        fieldErrors[err.path] =
                            err.message;
                    }
                );
                setErrors(fieldErrors);
            } else {
                console.error(
                    "Erro ao cadastrar produto:",
                    validationError
                );
            }
        }
    };

    useEffect(() => {
        fetch(`${URL_BASE}/produtos`)
            .then((response) => {
                return response.json();
            })
            .then((data) => {
                console.log(data);
                setProdutos([...data]);
            })
            .catch((error) => { });
    }, [])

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
                + Novo Produto
            </Button>
            <br /><br />

            <Table striped bordered hover >
                <thead>
                    <tr>
                        <th>
                            Nome
                        </th>
                        <th>
                            Preço
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {produtos.map((produto) => (
                        <tr key={produto.id}>
                            <td>
                                {produto.nome}
                            </td>
                            <td>
                                R$ {Number(
                                    produto.preco
                                ).toFixed(2)}
                            </td>
                        </tr>
                    ))}
                </tbody>

            </Table>

            < Modal
                show={mostrarModal}
                onHide={fecharModal}
                centered
            >
                <Modal.Header closeButton>
                    <Modal.Title>
                        Novo Produto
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
                                isInvalid={
                                    !!errors.nome
                                }
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.nome}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>
                                Preço
                            </Form.Label>
                            <Form.Control
                                type="number"
                                name="preco"
                                placeholder="0.00"
                                step="0.01"
                                min="0"
                                value={formData.preco}
                                onChange={handleChange}
                                isInvalid={
                                    !!errors.preco
                                }
                            />

                            <Form.Control.Feedback type="invalid">
                                {errors.preco}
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

export default Produtos